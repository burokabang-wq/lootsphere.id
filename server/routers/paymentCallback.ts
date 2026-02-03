import { publicProcedure, router } from "../_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import * as db from "../db";
import { createDigiflazzClient } from "../integrations/digiflazz";
import { sendDiscordNotification, createOrderNotificationEmbed, createPaymentSuccessEmbed, createOrderCompletedEmbed } from "../integrations/discord";
import { sendEmail, generateOrderConfirmationEmail, generatePaymentConfirmedEmail, generateOrderCompletedEmail } from "../integrations/email";

export const paymentCallbackRouter = router({
  /**
   * Tokopay payment callback webhook
   * Called by Tokopay when payment status changes
   */
  tokopayCallback: publicProcedure
    .input(z.object({
      merchant_id: z.string(),
      trx_id: z.string(),
      reff_id: z.string(), // This is our order number
      status: z.string(), // "Paid", "Failed", "Expired"
      amount: z.number(),
      fee: z.number().optional(),
      customer_name: z.string().optional(),
      customer_email: z.string().optional(),
      payment_channel: z.string().optional(),
      paid_at: z.string().optional(),
    }))
    .mutation(async ({ input }) => {
      console.log('[Payment Callback] Received:', input);

      // Find order by order number
      const order = await db.getOrderByNumber(input.reff_id);
      if (!order) {
        throw new TRPCError({ 
          code: 'NOT_FOUND', 
          message: 'Order not found' 
        });
      }

      // Create transaction record
      await db.createTransaction({
        orderId: order.id,
        transactionNumber: `TXN-${input.trx_id}`,
        paymentGateway: 'tokopay',
        gatewayTransactionId: input.trx_id,
        amount: input.amount.toString(),
        status: input.status.toLowerCase() as 'pending' | 'success' | 'failed' | 'expired',
        paymentMethod: input.payment_channel || 'unknown',
        paidAt: input.paid_at ? new Date(input.paid_at) : undefined,
      });

      // Handle payment status
      if (input.status === 'Paid') {
        // Update order status to processing
        await db.updateOrder(order.id, { status: 'processing' });

        // Send Discord notification for payment success
        const ordersWebhook = await db.getSetting('discord_webhook_orders');
        const fallbackWebhook = await db.getSetting('discord_webhook_url');
        const webhookUrl = ordersWebhook?.value || fallbackWebhook?.value;
        if (webhookUrl) {
          const embed = createPaymentSuccessEmbed({
            orderNumber: order.orderNumber,
            productName: order.productName,
            totalAmount: order.totalAmount,
            customerName: order.customerName || 'Unknown',
          });
          await sendDiscordNotification(webhookUrl, { embeds: [embed] });
        }

        // Send email notification for payment confirmed
        if (order.customerEmail) {
          const emailHtml = await generatePaymentConfirmedEmail({
            orderNumber: order.orderNumber,
            customerName: order.customerName || 'Customer',
            productName: order.productName,
            amount: parseFloat(order.totalAmount),
          });
          await sendEmail({
            to: order.customerEmail,
            subject: `Payment Confirmed - Order ${order.orderNumber}`,
            html: emailHtml,
            type: 'payment_confirmed',
          });
        }

        // Process top-up via Digiflazz
        try {
          await processTopUp(order.id);
        } catch (error) {
          console.error('[Payment Callback] Top-up failed:', error);
          // Don't throw error, just log it
          // We'll retry later or handle manually
        }
      } else if (input.status === 'Failed' || input.status === 'Expired') {
        // Update order status to failed
        await db.updateOrder(order.id, { status: 'failed' });
      }

      return { success: true };
    }),

  /**
   * Manual order processing trigger (admin only)
   */
  processOrder: publicProcedure
    .input(z.object({
      orderId: z.number(),
    }))
    .mutation(async ({ input }) => {
      await processTopUp(input.orderId);
      return { success: true };
    }),
});

/**
 * Process top-up via Digiflazz
 */
async function processTopUp(orderId: number) {
  // Get order details
  const order = await db.getOrderById(orderId);
  if (!order) {
    throw new TRPCError({ code: 'NOT_FOUND', message: 'Order not found' });
  }

  // Get product details
  const product = await db.getProductById(order.productId);
  if (!product) {
    throw new TRPCError({ code: 'NOT_FOUND', message: 'Product not found' });
  }

  // Check if product has Digiflazz SKU
  if (!product.digiflazzSku) {
    throw new TRPCError({ 
      code: 'BAD_REQUEST', 
      message: 'Product does not have Digiflazz SKU' 
    });
  }

  // Get Digiflazz credentials
  const usernameSetting = await db.getSetting('digiflazz_username');
  const apiKeySetting = await db.getSetting('digiflazz_api_key');

  if (!usernameSetting?.value || !apiKeySetting?.value) {
    throw new TRPCError({ 
      code: 'INTERNAL_SERVER_ERROR', 
      message: 'Digiflazz not configured' 
    });
  }

  // Create Digiflazz client
  const digiflazz = createDigiflazzClient(usernameSetting.value, apiKeySetting.value);

  // Get customer number (game user ID)
  const customerNo = order.gameUserId;
  if (!customerNo) {
    throw new TRPCError({ 
      code: 'BAD_REQUEST', 
      message: 'Game User ID is required for top-up' 
    });
  }

  // Process top-up
  try {
    const result = await digiflazz.topUp({
      buyerSkuCode: product.digiflazzSku,
      customerNo: customerNo,
      refId: order.orderNumber,
    });

    console.log('[Digiflazz] Top-up result:', result);

    // Update order based on result
    if (result.data.status === 'Sukses') {
      await db.updateOrder(orderId, { 
        status: 'completed',
        notes: `Top-up successful. SN: ${result.data.sn}`,
      });

      // Send Discord notification for completed order
      const ordersWebhook = await db.getSetting('discord_webhook_orders');
      const fallbackWebhook = await db.getSetting('discord_webhook_url');
      const webhookUrl = ordersWebhook?.value || fallbackWebhook?.value;
      if (webhookUrl) {
        const embed = createOrderCompletedEmbed({
          orderNumber: order.orderNumber,
          productName: order.productName,
          totalAmount: order.totalAmount,
          customerName: order.customerName || 'Unknown',
          digiflazzSn: result.data.sn,
        });
        await sendDiscordNotification(webhookUrl, { embeds: [embed] });
      }

      // Send email notification for order completed
      if (order.customerEmail) {
        const emailHtml = await generateOrderCompletedEmail({
          orderNumber: order.orderNumber,
          customerName: order.customerName || 'Customer',
          productName: order.productName,
          serialNumber: result.data.sn,
        });
        await sendEmail({
          to: order.customerEmail,
          subject: `Order Completed - ${order.orderNumber}`,
          html: emailHtml,
          type: 'order_completed',
        });
      }
      
      // Create transaction record
      await db.createTransaction({
        orderId: orderId,
        transactionNumber: `TXN-DGF-${result.data.ref_id}`,
        paymentGateway: 'digiflazz',
        gatewayTransactionId: result.data.ref_id,
        amount: result.data.price.toString(),
        status: 'success',
        paymentMethod: 'digiflazz_topup',
      });
    } else if (result.data.status === 'Gagal') {
      await db.updateOrder(orderId, { 
        status: 'failed',
        notes: `Top-up failed: ${result.data.message}`,
      });
      
      await db.createTransaction({
        orderId: orderId,
        transactionNumber: `TXN-DGF-${result.data.ref_id}`,
        paymentGateway: 'digiflazz',
        gatewayTransactionId: result.data.ref_id,
        amount: result.data.price.toString(),
        status: 'failed',
        paymentMethod: 'digiflazz_topup',
      });
    } else {
      // Status is "Pending" or other
      await db.updateOrder(orderId, { 
        status: 'processing',
        notes: `Top-up pending: ${result.data.message}`,
      });
    }

    return result;
  } catch (error: any) {
    console.error('[Digiflazz] Top-up error:', error);
    
    await db.updateOrder(orderId, { 
      status: 'failed',
      notes: `Top-up error: ${error.message || 'Unknown error'}`,
    });
    
    throw error;
  }
}
