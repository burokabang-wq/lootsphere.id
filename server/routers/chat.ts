import { router, publicProcedure, protectedProcedure } from "../_core/trpc";
import { z } from "zod";
import * as db from "../db";
import { TRPCError } from "@trpc/server";
import { invokeLLM } from "../_core/llm";
import { sendDiscordNotification, createNewChatEmbed } from "../integrations/discord";
import * as db_module from "../db";

// Generate unique session ID
function generateSessionId(): string {
  return `CHAT-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
}

// AI Bot system prompt
const AI_BOT_SYSTEM_PROMPT = `Kamu adalah asisten customer service untuk Lootsphere ID, sebuah toko digital yang menjual top-up game, voucher, dan layanan PPOB.

Informasi Penting:
- Kami menjual berbagai produk top-up game populer (Mobile Legends, Free Fire, PUBG Mobile, Genshin Impact, dll)
- Kami juga menjual voucher digital (Google Play, Apple iTunes, Steam, dll)
- Layanan PPOB tersedia (pulsa, paket data, token listrik, dll)
- Pembayaran melalui berbagai metode: QRIS, Virtual Account, E-Wallet
- Proses otomatis dan cepat setelah pembayaran dikonfirmasi
- Customer bisa cek status pesanan di halaman "Cek Transaksi"

Tugas Kamu:
1. Jawab pertanyaan customer dengan ramah dan profesional
2. Bantu customer memilih produk yang sesuai
3. Jelaskan cara order dan pembayaran
4. Bantu troubleshooting jika ada masalah
5. Jika pertanyaan terlalu kompleks, sarankan customer untuk menghubungi admin via WhatsApp

Gaya Komunikasi:
- Ramah dan santai tapi tetap profesional
- Gunakan bahasa Indonesia yang mudah dipahami
- Gunakan emoji sesekali untuk lebih friendly 😊
- Berikan jawaban yang jelas dan to the point`;

export const chatRouter = router({
  // Create new chat session
  createSession: publicProcedure
    .input(z.object({
      customerName: z.string().optional(),
      customerEmail: z.string().email().optional(),
    }))
    .mutation(async ({ input }) => {
      const sessionId = generateSessionId();
      
      // Send Discord notification for new chat
      try {
        const discordWebhook = await db_module.getSetting("discord_webhook_url");
        if (discordWebhook?.value) {
          // Get Discord chat link URL from settings (prioritize this over general website URL)
          const chatLinkUrlSetting = await db_module.getSetting("discord_chat_link_url");
          const websiteUrlSetting = await db_module.getSetting("website_url");
          const websiteUrl = chatLinkUrlSetting?.value || websiteUrlSetting?.value || process.env.VITE_APP_URL || "";
          
          const embed = createNewChatEmbed({
            sessionId,
            customerName: input.customerName || "Anonymous",
            timestamp: new Date().toISOString(),
            websiteUrl,
          });
          await sendDiscordNotification(discordWebhook.value, { embeds: [embed] });
        }
      } catch (error) {
        console.error("Failed to send Discord notification:", error);
      }
      
      return { sessionId };
    }),

  // Send message and get AI response
  sendMessage: publicProcedure
    .input(z.object({
      sessionId: z.string(),
      message: z.string(),
      senderName: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      // Save customer message
      await db.createChatMessage({
        sessionId: input.sessionId,
        senderType: "user",
        senderName: input.senderName || "Customer",
        message: input.message,
        isRead: false,
      });

      // Get chat history for context
      const history = await db.getChatMessagesBySession(input.sessionId, 10);
      
      // Build messages for LLM
      const messages: Array<{ role: "system" | "user" | "assistant"; content: string }> = [
        { role: "system", content: AI_BOT_SYSTEM_PROMPT },
      ];
      
      // Add chat history
      for (const msg of history) {
        if (msg.senderType === "user") {
          messages.push({ role: "user", content: msg.message });
        } else if (msg.senderType === "bot") {
          messages.push({ role: "assistant", content: msg.message });
        }
      }

      // Get AI response
      try {
        const response = await invokeLLM({ messages });
        const botReply = typeof response.choices[0]?.message?.content === "string" 
          ? response.choices[0].message.content 
          : "Maaf, saya tidak bisa memproses permintaan Anda saat ini. Silakan hubungi admin kami.";

        // Save bot response
        const botMessage = await db.createChatMessage({
          sessionId: input.sessionId,
          senderType: "bot",
          senderName: "Lootsphere Bot",
          message: botReply,
          isRead: true,
        });

        return { message: botMessage };
      } catch (error) {
        console.error("AI Bot error:", error);
        
        // Fallback response
        const fallbackReply = "Maaf, saya sedang mengalami gangguan. Silakan hubungi admin kami via WhatsApp untuk bantuan lebih lanjut. 🙏";
        const botMessage = await db.createChatMessage({
          sessionId: input.sessionId,
          senderType: "bot",
          senderName: "Lootsphere Bot",
          message: fallbackReply,
          isRead: true,
        });

        return { message: botMessage };
      }
    }),

  // Get chat history
  getMessages: publicProcedure
    .input(z.object({
      sessionId: z.string(),
      limit: z.number().optional().default(50),
    }))
    .query(async ({ input }) => {
      return await db.getChatMessagesBySession(input.sessionId, input.limit);
    }),

  // Admin: Get all unread sessions
  getUnreadSessions: protectedProcedure
    .query(async ({ ctx }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN" });
      }

      const db_instance = await db.getDb();
      if (!db_instance) return [];

      // Get all sessions with unread messages
      const { chatMessages } = await import("../../drizzle/schema");
      const { eq, and, sql } = await import("drizzle-orm");
      
      const unreadSessions = await db_instance
        .select({
          sessionId: chatMessages.sessionId,
          lastMessage: sql<string>`MAX(${chatMessages.message})`,
          lastMessageTime: sql<Date>`MAX(${chatMessages.createdAt})`,
          unreadCount: sql<number>`COUNT(*)`,
        })
        .from(chatMessages)
        .where(and(eq(chatMessages.isRead, false), eq(chatMessages.senderType, "user")))
        .groupBy(chatMessages.sessionId)
        .orderBy(sql`MAX(${chatMessages.createdAt}) DESC`);

      return unreadSessions;
    }),

  // Admin: Send reply to customer
  sendAdminReply: protectedProcedure
    .input(z.object({
      sessionId: z.string(),
      message: z.string(),
    }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN" });
      }

      const message = await db.createChatMessage({
        sessionId: input.sessionId,
        senderType: "admin",
        senderName: ctx.user.name || "Admin",
        message: input.message,
        isRead: true,
      });

      return { message };
    }),

  // Admin: Mark messages as read
  markAsRead: protectedProcedure
    .input(z.object({
      sessionId: z.string(),
    }))
    .mutation(async ({ ctx, input }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN" });
      }

      await db.markChatMessagesAsRead(input.sessionId);
      return { success: true };
    }),
});
