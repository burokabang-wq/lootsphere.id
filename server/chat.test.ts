import { describe, it, expect, beforeAll } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";
import * as db from "./db";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createContext(user?: AuthenticatedUser): TrpcContext {
  return {
    user: user || null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

describe("Chat System", () => {
  let sessionId: string;
  const testCustomerName = "Test Customer";

  it("should create a new chat session", async () => {
    const ctx = createContext();
    const caller = appRouter.createCaller(ctx);
    
    const result = await caller.chat.createSession({
      customerName: testCustomerName,
    });

    expect(result).toBeDefined();
    expect(result.sessionId).toBeDefined();
    expect(result.sessionId).toMatch(/^CHAT-/);
    
    sessionId = result.sessionId;
  });

  it("should send a customer message and receive AI bot reply", async () => {
    const ctx = createContext();
    const caller = appRouter.createCaller(ctx);
    
    const result = await caller.chat.sendMessage({
      sessionId,
      message: "Halo, saya ingin tahu tentang top-up Mobile Legends",
      senderName: testCustomerName,
    });

    expect(result).toBeDefined();
    expect(result.message).toBeDefined();
    expect(result.message.senderType).toBe("bot");
    expect(result.message.message).toBeDefined();
    expect(result.message.message.length).toBeGreaterThan(0);
  }, 10000);

  it("should retrieve chat message history", async () => {
    const ctx = createContext();
    const caller = appRouter.createCaller(ctx);
    
    const messages = await caller.chat.getMessages({
      sessionId,
      limit: 50,
    });

    expect(messages).toBeDefined();
    expect(Array.isArray(messages)).toBe(true);
    expect(messages.length).toBeGreaterThan(0);
  });

  it("should handle multiple messages in conversation", async () => {
    const ctx = createContext();
    const caller = appRouter.createCaller(ctx);
    
    // Send second message
    const result2 = await caller.chat.sendMessage({
      sessionId,
      message: "Berapa harga diamond 100?",
      senderName: testCustomerName,
    });

    expect(result2.message.senderType).toBe("bot");
    expect(result2.message.message).toBeDefined();
  }, 10000);

  it("should handle bot fallback on error gracefully", async () => {
    const ctx = createContext();
    const caller = appRouter.createCaller(ctx);
    
    // Send a very long message that might cause issues
    const longMessage = "Test ".repeat(1000);
    
    const result = await caller.chat.sendMessage({
      sessionId,
      message: longMessage,
      senderName: testCustomerName,
    });

    // Should still get a response, even if it's a fallback
    expect(result).toBeDefined();
    expect(result.message).toBeDefined();
    expect(result.message.senderType).toBe("bot");
  }, 10000);
});

describe("Admin Chat Management", () => {
  let adminSessionId: string;

  beforeAll(async () => {
    // Create a test session
    const ctx = createContext();
    const caller = appRouter.createCaller(ctx);
    const result = await caller.chat.createSession({
      customerName: "Admin Test Customer",
    });
    adminSessionId = result.sessionId;

    // Send a message to create unread
    await caller.chat.sendMessage({
      sessionId: adminSessionId,
      message: "Test message for admin",
      senderName: "Admin Test Customer",
    });
  });

  it("should get unread chat sessions for admin", async () => {
    const adminUser: AuthenticatedUser = {
      id: 1,
      openId: "admin-test",
      role: "admin",
      name: "Admin",
      email: "admin@test.com",
      loginMethod: "manus",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    };
    const ctx = createContext(adminUser);
    const adminCaller = appRouter.createCaller(ctx);

    const unreadSessions = await adminCaller.chat.getUnreadSessions();

    expect(unreadSessions).toBeDefined();
    expect(Array.isArray(unreadSessions)).toBe(true);
    // Should have at least our test session
    expect(unreadSessions.length).toBeGreaterThan(0);
  });

  it("should allow admin to send reply", async () => {
    const adminUser: AuthenticatedUser = {
      id: 1,
      openId: "admin-test",
      role: "admin",
      name: "Admin",
      email: "admin@test.com",
      loginMethod: "manus",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    };
    const ctx = createContext(adminUser);
    const adminCaller = appRouter.createCaller(ctx);

    const result = await adminCaller.chat.sendAdminReply({
      sessionId: adminSessionId,
      message: "Halo, ada yang bisa saya bantu?",
    });

    expect(result).toBeDefined();
    expect(result.message).toBeDefined();
    expect(result.message.senderType).toBe("admin");
    expect(result.message.senderName).toBe("Admin");
  });

  it("should mark messages as read", async () => {
    const adminUser: AuthenticatedUser = {
      id: 1,
      openId: "admin-test",
      role: "admin",
      name: "Admin",
      email: "admin@test.com",
      loginMethod: "manus",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    };
    const ctx = createContext(adminUser);
    const adminCaller = appRouter.createCaller(ctx);

    const result = await adminCaller.chat.markAsRead({
      sessionId: adminSessionId,
    });

    expect(result).toBeDefined();
    expect(result.success).toBe(true);
  });

  it("should prevent non-admin from accessing admin functions", async () => {
    const regularUser: AuthenticatedUser = {
      id: 2,
      openId: "user-test",
      role: "user",
      name: "User",
      email: "user@test.com",
      loginMethod: "manus",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    };
    const ctx = createContext(regularUser);
    const userCaller = appRouter.createCaller(ctx);

    await expect(
      userCaller.chat.getUnreadSessions()
    ).rejects.toThrow();

    await expect(
      userCaller.chat.sendAdminReply({
        sessionId: adminSessionId,
        message: "Unauthorized reply",
      })
    ).rejects.toThrow();
  });
});
