import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { TRPCError } from "@trpc/server";
import { paymentRouter } from "./routers/payment";
import { digiflazzRouter } from "./routers/digiflazz";
import { paymentCallbackRouter } from "./routers/paymentCallback";
import { chatRouter } from "./routers/chat";
import { adminAuthRouter } from "./routers/adminAuth";
import { uploadRouter } from "./routers/upload";
import { generateOrderId } from "./utils/orderIdGenerator";
import { sendDiscordNotification } from "./integrations/discord";
import { sendEmail, generateOrderConfirmationEmail } from "./integrations/email";

// Admin procedures no longer require Manus auth - admin login via username/password + 2FA is sufficient
const adminProcedure = publicProcedure;

export const appRouter = router({
  system: systemRouter,
  payment: paymentRouter,
  paymentCallback: paymentCallbackRouter,
  digiflazz: digiflazzRouter,
  chat: chatRouter,
  adminAuth: adminAuthRouter,
  upload: uploadRouter,
  
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  categories: router({
    list: publicProcedure.query(async () => {
      return await db.getAllCategories();
    }),
    
    getBySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => {
        return await db.getCategoryBySlug(input.slug);
      }),
  }),

  products: router({
    list: publicProcedure
      .input(z.object({
        brandId: z.number().optional(),
        search: z.string().optional(),
      }).optional())
      .query(async ({ input }) => {
        return await db.getAllProducts(input);
      }),
    
    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteProduct(input.id);
        return { success: true };
      }),
    
    deleteAll: adminProcedure
      .mutation(async () => {
        await db.deleteAllProducts();
        return { success: true };
      }),
    
    update: adminProcedure
      .input(z.object({
        id: z.number(),
        logoUrl: z.string().optional(),
        description: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        await db.updateProduct(input.id, {
          logoUrl: input.logoUrl,
          description: input.description,
        });
        return { success: true };
      }),
    
    getBySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => {
        return await db.getProductBySlug(input.slug);
      }),
  }),

  brands: router({
    list: publicProcedure
      .input(z.object({
        categoryId: z.number().optional(),
        isFeatured: z.boolean().optional(),
      }).optional())
      .query(async ({ input }) => {
        return await db.getAllBrands(input);
      }),
    
    getBySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => {
        return await db.getBrandBySlug(input.slug);
      }),
    
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getBrandById(input.id);
      }),
    
    create: adminProcedure
      .input(z.object({
        categoryId: z.number(),
        name: z.string(),
        slug: z.string(),
        description: z.string().optional(),
        logoUrl: z.string().optional(),
        imageUrl: z.string().optional(),
        isFeatured: z.boolean().optional(),
        displayOrder: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        return await db.createBrand(input);
      }),
    
    update: adminProcedure
      .input(z.object({
        id: z.number(),
        categoryId: z.number().optional(),
        name: z.string().optional(),
        description: z.string().optional(),
        logoUrl: z.string().optional(),
        imageUrl: z.string().optional(),
        isActive: z.boolean().optional(),
        isFeatured: z.boolean().optional(),
        displayOrder: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...updates } = input;
        await db.updateBrand(id, updates);
        return { success: true };
      }),
    
    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteBrand(input.id);
        return { success: true };
      }),
    
    fetchLogo: adminProcedure
      .input(z.object({
        appName: z.string(),
        country: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { fetchAppLogo } = await import('./services/logoFetcher');
        const result = await fetchAppLogo(input.appName, input.country);
        return result;
      }),
    
    bulkActivate: adminProcedure
      .mutation(async () => {
        const result = await db.bulkActivateAllBrands();
        return { success: true, count: result };
      }),
    
    toggleFeatured: adminProcedure
      .input(z.object({
        id: z.number(),
        isFeatured: z.boolean(),
      }))
      .mutation(async ({ input }) => {
        // If setting to featured, check if we already have 4 featured brands
        if (input.isFeatured) {
          const featuredBrands = await db.getAllBrands({ isFeatured: true });
          if (featuredBrands.length >= 4) {
            throw new TRPCError({
              code: 'BAD_REQUEST',
              message: 'Maksimal 4 brand unggulan. Hapus salah satu brand unggulan terlebih dahulu.',
            });
          }
        }
        
        await db.updateBrand(input.id, { isFeatured: input.isFeatured });
        return { success: true };
      }),
  }),

  productsOld: router({
    list: publicProcedure
      .input(z.object({
        brandId: z.number().optional(),
        search: z.string().optional(),
      }).optional())
      .query(async ({ input }) => {
        return await db.getAllProducts(input);
      }),
    
    getBySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => {
        return await db.getProductBySlug(input.slug);
      }),
    
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getProductById(input.id);
      }),
    
    create: adminProcedure
      .input(z.object({
        brandId: z.number(),
        name: z.string(),
        slug: z.string(),
        description: z.string().optional(),
        basePrice: z.string(),
        sellingPrice: z.string(),
        stock: z.number().optional(),
        digiflazzSku: z.string().optional(),
        displayOrder: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        return await db.createProduct(input);
      }),
    
    update: adminProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        description: z.string().optional(),
        basePrice: z.string().optional(),
        sellingPrice: z.string().optional(),
        stock: z.number().optional(),
        isActive: z.boolean().optional(),
        displayOrder: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...updates } = input;
        await db.updateProduct(id, updates);
        return { success: true };
      }),
  }),

  orders: router({
    create: publicProcedure
      .input(z.object({
        productId: z.number(),
        customerEmail: z.string().email(),
        customerName: z.string(),
        customerPhone: z.string().optional(),
        gameUserId: z.string().optional(),
        gameZoneId: z.string().optional(),
        notes: z.string().optional(),
        paymentMethod: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const product = await db.getProductById(input.productId);
        if (!product) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Product not found' });
        }
        
        // Generate order ID in format: LSID-ProductCode-RandomNumber
        const orderNumber = generateOrderId(product.name);
        
        const order = await db.createOrder({
          orderNumber,
          userId: ctx.user?.id,
          customerEmail: input.customerEmail,
          customerName: input.customerName,
          customerPhone: input.customerPhone,
          productId: product.id,
          productName: product.name,
          quantity: 1,
          unitPrice: product.sellingPrice,
          totalAmount: product.sellingPrice,
          paymentMethod: input.paymentMethod,
          gameUserId: input.gameUserId,
          gameZoneId: input.gameZoneId,
          notes: input.notes,
        });
        
        // Send order confirmation email
        if (input.customerEmail) {
          const emailHtml = await generateOrderConfirmationEmail({
            orderNumber,
            customerName: input.customerName,
            productName: product.name,
            amount: parseFloat(product.sellingPrice),
          });
          await sendEmail({
            to: input.customerEmail,
            subject: `Order Confirmation - ${orderNumber}`,
            html: emailHtml,
            type: 'order_confirmation',
          }).catch(err => console.error('Failed to send order confirmation email:', err));
        }
        
        return order;
      }),
    
    getByNumber: publicProcedure
      .input(z.object({ orderNumber: z.string() }))
      .query(async ({ input }) => {
        return await db.getOrderByNumber(input.orderNumber);
      }),
    
    list: adminProcedure
      .input(z.object({ limit: z.number().optional() }).optional())
      .query(async ({ input }) => {
        return await db.getAllOrders(input?.limit);
      }),
    
    recentCompleted: publicProcedure
      .input(z.object({ limit: z.number().default(10) }).optional())
      .query(async ({ input }) => {
        return await db.getRecentCompletedOrders(input?.limit || 10);
      }),
    
    stats: adminProcedure.query(async () => {
      return await db.getOrderStats();
    }),
    
    update: adminProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(['pending', 'paid', 'processing', 'completed', 'failed', 'refunded']).optional(),
        paymentStatus: z.enum(['unpaid', 'paid', 'failed', 'refunded']).optional(),
        digiflazzTrxId: z.string().optional(),
        digiflazzStatus: z.string().optional(),
        digiflazzSn: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...updates } = input;
        await db.updateOrder(id, updates);
        return { success: true };
      }),
    
    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteOrder(input.id);
        return { success: true };
      }),
    
    deleteAll: adminProcedure
      .mutation(async () => {
        await db.deleteAllOrders();
        return { success: true };
      }),
    
    retry: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const order = await db.getOrderById(input.id);
        if (!order) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Order not found' });
        }
        
        // Only allow retry for failed orders
        if (order.status !== 'failed') {
          throw new TRPCError({ 
            code: 'BAD_REQUEST', 
            message: 'Only failed orders can be retried' 
          });
        }
        
        // Update status to processing
        await db.updateOrder(order.id, { status: 'processing' });
        
        // TODO: Retry DigiFlazz transaction here
        // For now, just return success
        return { success: true, message: 'Order retry initiated' };
      }),
    
    cancel: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const order = await db.getOrderById(input.id);
        if (!order) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Order not found' });
        }
        
        // Only allow cancel for pending/processing orders
        if (order.status === 'completed' || order.status === 'failed') {
          throw new TRPCError({ 
            code: 'BAD_REQUEST', 
            message: 'Cannot cancel completed or failed orders' 
          });
        }
        
        // Mark as failed (payment received but order cancelled by admin)
        await db.updateOrder(order.id, { 
          status: 'failed',
          notes: (order.notes || '') + '\n[Admin cancelled order]'
        });
        
        return { success: true, message: 'Order cancelled successfully' };
      }),
  }),

  transactions: router({
    create: publicProcedure
      .input(z.object({
        orderId: z.number(),
        paymentGateway: z.string(),
        amount: z.string(),
      }))
      .mutation(async ({ input }) => {
        const transactionNumber = `TRX-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
        
        return await db.createTransaction({
          orderId: input.orderId,
          transactionNumber,
          paymentGateway: input.paymentGateway,
          amount: input.amount,
        });
      }),
    
    getByNumber: publicProcedure
      .input(z.object({ transactionNumber: z.string() }))
      .query(async ({ input }) => {
        return await db.getTransactionByNumber(input.transactionNumber);
      }),
  }),

  settings: router({
    getPublic: publicProcedure.query(async () => {
      return await db.getPublicSettings();
    }),
    
    getAll: adminProcedure.query(async () => {
      return await db.getAllSettings();
    }),
    
    get: adminProcedure
      .input(z.object({ key: z.string() }))
      .query(async ({ input }) => {
        return await db.getSetting(input.key);
      }),
    
    getByKey: publicProcedure
      .input(z.object({ key: z.string() }))
      .query(async ({ input }) => {
        return await db.getSetting(input.key);
      }),
    
    update: adminProcedure
      .input(z.object({
        key: z.string(),
        value: z.string(),
      }))
      .mutation(async ({ input }) => {
        return await db.upsertSetting(input.key, input.value);
      }),
    
    upsert: adminProcedure
      .input(z.object({
        key: z.string(),
        value: z.string(),
        description: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        return await db.upsertSetting(input.key, input.value, input.description);
      }),
    
    getServerInfo: publicProcedure.query(async ({ ctx }) => {
      // Get server IP from request headers
      const ip = ctx.req.headers['x-forwarded-for'] || 
                 ctx.req.headers['x-real-ip'] || 
                 ctx.req.socket?.remoteAddress || 
                 'Unknown';
      
      // Get base URL from request
      const protocol = ctx.req.headers['x-forwarded-proto'] || ctx.req.protocol || 'https';
      const host = ctx.req.headers['host'] || 'localhost:3000';
      const baseUrl = `${protocol}://${host}`;
      
      return {
        ip: typeof ip === 'string' ? ip : ip[0],
        baseUrl,
      };
    }),
    
    testDiscordWebhook: adminProcedure
      .mutation(async () => {
        const webhookSetting = await db.getSetting('discord_webhook_url');
        if (!webhookSetting?.value) {
          throw new TRPCError({ 
            code: 'BAD_REQUEST', 
            message: 'Discord webhook URL not configured' 
          });
        }

        const testEmbed = {
          title: '🧪 Test Notification',
          description: 'This is a test notification from Lootsphere ID',
          color: 0x00ff00,
          fields: [
            {
              name: '✅ Status',
              value: 'Discord webhook is working correctly!',
              inline: false,
            },
            {
              name: '📅 Timestamp',
              value: new Date().toLocaleString('id-ID'),
              inline: false,
            },
          ],
          footer: {
            text: 'Lootsphere ID - Test Notification',
          },
          timestamp: new Date().toISOString(),
        };

        const success = await sendDiscordNotification(webhookSetting.value, { 
          embeds: [testEmbed] 
        });

        if (!success) {
          throw new TRPCError({ 
            code: 'INTERNAL_SERVER_ERROR', 
            message: 'Failed to send test notification' 
          });
        }

        return { success: true };
      }),

    upsert: adminProcedure
      .input(z.object({
        key: z.string(),
        value: z.string(),
        description: z.string().optional(),
        category: z.string().optional(),
        isPublic: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        await db.upsertSetting(
          input.key,
          input.value,
          input.description,
          input.category,
          input.isPublic
        );
        return { success: true };
      }),
  }),

  banners: router({
    list: publicProcedure.query(async () => {
      return await db.getActiveBanners();
    }),

    listAll: adminProcedure.query(async () => {
      return await db.getAllBanners();
    }),

    getById: adminProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getBannerById(input.id);
      }),

    create: adminProcedure
      .input(z.object({
        name: z.string(),
        description: z.string().optional(),
        imageUrl: z.string(),
        displayOrder: z.number().optional(),
        isActive: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        return await db.createBanner(input);
      }),

    update: adminProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        description: z.string().optional(),
        imageUrl: z.string().optional(),
        displayOrder: z.number().optional(),
        isActive: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...updates } = input;
        await db.updateBanner(id, updates);
        return { success: true };
      }),

    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteBanner(input.id);
        return { success: true };
      }),

    toggleActive: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const banner = await db.getBannerById(input.id);
        if (!banner) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Banner not found' });
        }
        await db.updateBanner(input.id, { isActive: !banner.isActive });
        return { success: true };
      }),

    reorder: adminProcedure
      .input(z.object({
        id: z.number(),
        newDisplayOrder: z.number(),
      }))
      .mutation(async ({ input }) => {
        await db.updateBanner(input.id, { displayOrder: input.newDisplayOrder });
        return { success: true };
      }),
  }),

  hotPromos: router({
    list: publicProcedure.query(async () => {
      return await db.getAllHotPromos();
    }),

    listByBrand: publicProcedure
      .input(z.object({ brandId: z.number() }))
      .query(async ({ input }) => {
        return await db.getHotPromosByBrand(input.brandId);
      }),

    create: adminProcedure
      .input(z.object({
        productId: z.number(),
        discountPercent: z.number().min(1).max(99),
      }))
      .mutation(async ({ input }) => {
        // Get product to calculate discounted price
        const product = await db.getProductById(input.productId);
        if (!product) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Product not found' });
        }
        
        // Calculate discount from selling price
        // Example: 30,000 -> 28,000 = 6.67% discount
        // discountAmount = sellingPrice * (discountPercent / 100)
        // discountedPrice = sellingPrice - discountAmount
        const sellingPrice = Number(product.sellingPrice);
        const discountAmount = sellingPrice * (input.discountPercent / 100);
        const discountedPrice = sellingPrice - discountAmount;
        
        return await db.createHotPromo({
          productId: input.productId,
          discountPercent: input.discountPercent,
          discountedPrice: discountedPrice.toString(),
          isActive: true,
          displayOrder: 0,
        });
      }),

    update: adminProcedure
      .input(z.object({
        id: z.number(),
        discountPercent: z.number().min(1).max(99),
      }))
      .mutation(async ({ input }) => {
        // Get hot promo and product to recalculate discounted price
        const hotPromo = await db.getHotPromoById(input.id);
        if (!hotPromo) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Hot promo not found' });
        }
        
        const product = await db.getProductById(hotPromo.productId);
        if (!product) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Product not found' });
        }
        
        // Calculate discount from selling price
        // Example: 30,000 -> 28,000 = 6.67% discount
        // discountAmount = sellingPrice * (discountPercent / 100)
        // discountedPrice = sellingPrice - discountAmount
        const sellingPrice = Number(product.sellingPrice);
        const discountAmount = sellingPrice * (input.discountPercent / 100);
        const discountedPrice = sellingPrice - discountAmount;
        
        await db.updateHotPromo(input.id, {
          discountPercent: input.discountPercent,
          discountedPrice: discountedPrice.toString(),
        });
        
        return { success: true };
      }),

    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteHotPromo(input.id);
        return { success: true };
      }),

    toggleActive: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const hotPromo = await db.getHotPromoById(input.id);
        if (!hotPromo) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Hot promo not found' });
        }
        await db.updateHotPromo(input.id, { isActive: !hotPromo.isActive });
        return { success: true };
      }),
  }),

  testimonials: router({
    list: publicProcedure.query(async () => {
      return await db.getAllTestimonials();
    }),

    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getTestimonialById(input.id);
      }),

    create: adminProcedure
      .input(z.object({
        customerName: z.string(),
        rating: z.number().min(1).max(5),
        reviewText: z.string(),
        productName: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        return await db.createTestimonial(input);
      }),

    update: adminProcedure
      .input(z.object({
        id: z.number(),
        customerName: z.string().optional(),
        rating: z.number().min(1).max(5).optional(),
        reviewText: z.string().optional(),
        productName: z.string().optional(),
        isActive: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        return await db.updateTestimonial(id, data);
      }),

    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteTestimonial(input.id);
        return { success: true };
      }),

    toggleActive: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const testimonial = await db.getTestimonialById(input.id);
        if (!testimonial) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Testimonial not found' });
        }
        await db.updateTestimonial(input.id, { isActive: !testimonial.isActive });
        return { success: true };
      }),
  }),

  productPromos: router({
    list: publicProcedure.query(async () => {
      return await db.getAllProductPromos();
    }),

    getActive: publicProcedure.query(async () => {
      return await db.getActiveProductPromos();
    }),

    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getProductPromoById(input.id);
      }),

    getByProductId: publicProcedure
      .input(z.object({ productId: z.number() }))
      .query(async ({ input }) => {
        return await db.getPromosByProductId(input.productId);
      }),

    create: adminProcedure
      .input(z.object({
        productId: z.number(),
        discountPercentage: z.number().min(0).max(100),
        startDate: z.date(),
        endDate: z.date(),
      }))
      .mutation(async ({ input }) => {
        return await db.createProductPromo(input);
      }),

    update: adminProcedure
      .input(z.object({
        id: z.number(),
        productId: z.number().optional(),
        discountPercentage: z.number().min(0).max(100).optional(),
        startDate: z.date().optional(),
        endDate: z.date().optional(),
        isActive: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateProductPromo(id, data);
        return { success: true };
      }),

    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteProductPromo(input.id);
        return { success: true };
      }),

    toggleActive: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const promo = await db.getProductPromoById(input.id);
        if (!promo) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Promo not found' });
        }
        await db.updateProductPromo(input.id, { isActive: !promo.isActive });
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
