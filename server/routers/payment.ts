import { router, publicProcedure } from "../_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import * as db from "../db";
import { createTokopayClient } from "../integrations/tokopay";

export const paymentRouter = router({
  createPayment: publicProcedure
    .input(z.object({
      orderId: z.number(),
      paymentMethod: z.string(),
    }))
    .mutation(async ({ input }) => {
      // Get order details
      const order = await db.getOrderById(input.orderId);
      if (!order) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Order not found' });
      }

      // Get Tokopay credentials from settings
      const merchantIdSetting = await db.getSetting('tokopay_merchant_id');
      const secretKeySetting = await db.getSetting('tokopay_secret_key');

      if (!merchantIdSetting?.value || !secretKeySetting?.value) {
        throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Payment gateway not configured' });
      }

      // Create Tokopay client
      const tokopay = createTokopayClient(merchantIdSetting.value, secretKeySetting.value);

      try {
        // Create payment order
        const paymentResponse = await tokopay.createOrder({
          kodeChannel: input.paymentMethod,
          reffId: order.orderNumber,
          amount: Math.round(Number(order.totalAmount)),
          customerName: order.customerName || 'Customer',
          customerEmail: order.customerEmail || 'customer@example.com',
          customerPhone: order.customerPhone || undefined,
          redirectUrl: `${process.env.VITE_APP_URL || 'http://localhost:3000'}/payment/callback`,
          expiredMinutes: 60,
          items: [{
            product_code: `PROD-${order.productId}`,
            name: order.productName || 'Product',
            price: Math.round(Number(order.totalAmount)),
          }],
        });

        console.log('[Payment] Tokopay response:', JSON.stringify(paymentResponse, null, 2));

        if (paymentResponse.status !== 'success') {
          throw new TRPCError({ 
            code: 'INTERNAL_SERVER_ERROR', 
            message: paymentResponse.message || 'Failed to create payment' 
          });
        }

        // Create transaction record
        const transaction = await db.createTransaction({
          orderId: order.id,
          transactionNumber: paymentResponse.data.trx_id,
          paymentGateway: 'tokopay',
          paymentMethod: input.paymentMethod,
          amount: order.totalAmount,
          gatewayTransactionId: paymentResponse.data.trx_id,
          gatewayResponse: JSON.stringify(paymentResponse),
          paymentUrl: paymentResponse.data.pay_url || '',
          expiredAt: new Date(Date.now() + 60 * 60 * 1000), // Default 1 hour expiry
        });

        // Update order status
        await db.updateOrder(order.id, {
          status: 'pending',
          paymentMethod: input.paymentMethod,
        });

        return {
          success: true,
          transactionNumber: transaction.transactionNumber,
          paymentUrl: paymentResponse.data.pay_url || '',
          totalAmount: paymentResponse.data.total_bayar,
          expiredAt: new Date(Date.now() + 60 * 60 * 1000), // Default 1 hour expiry
        };
      } catch (error: any) {
        console.error('[Payment] Error creating payment:', error);
        throw new TRPCError({ 
          code: 'INTERNAL_SERVER_ERROR', 
          message: error.message || 'Failed to create payment' 
        });
      }
    }),

  checkPaymentStatus: publicProcedure
    .input(z.object({
      orderNumber: z.string(),
    }))
    .query(async ({ input }) => {
      // Get order
      const order = await db.getOrderByNumber(input.orderNumber);
      if (!order) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Order not found' });
      }

      // Get transaction
      const transactions = await db.getTransactionsByOrderId(order.id);
      if (!transactions || transactions.length === 0) {
        return {
          status: 'pending',
          message: 'Payment not initiated',
        };
      }

      const transaction = transactions[0];

      // Get Tokopay credentials
      const merchantIdSetting = await db.getSetting('tokopay_merchant_id');
      const secretKeySetting = await db.getSetting('tokopay_secret_key');

      if (!merchantIdSetting?.value || !secretKeySetting?.value) {
        throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Payment gateway not configured' });
      }

      const tokopay = createTokopayClient(merchantIdSetting.value, secretKeySetting.value);

      try {
        const statusResponse = await tokopay.checkOrderStatus(order.orderNumber);

        if (statusResponse.status === 'success' && statusResponse.data) {
          // Update transaction status
          const newStatus = statusResponse.data.status_trx === 'paid' ? 'success' : 'pending';
          await db.updateTransaction(transaction.id, {
            status: newStatus,
            gatewayResponse: JSON.stringify(statusResponse),
            paidAt: statusResponse.data.paid_at ? new Date(statusResponse.data.paid_at) : undefined,
          });

          // Update order status if paid
          if (statusResponse.data.status_trx === 'paid') {
            await db.updateOrder(order.id, {
              status: 'paid',
              paymentStatus: 'paid',
            });
          }

          return {
            status: statusResponse.data.status_trx,
            message: 'Payment status updated',
            paidAt: statusResponse.data.paid_at,
          };
        }

        return {
          status: 'pending',
          message: statusResponse.message || 'Payment pending',
        };
      } catch (error: any) {
        console.error('[Payment] Error checking status:', error);
        return {
          status: 'error',
          message: 'Failed to check payment status',
        };
      }
    }),

  getPaymentChannels: publicProcedure.query(async () => {
    const merchantIdSetting = await db.getSetting('tokopay_merchant_id');
    const secretKeySetting = await db.getSetting('tokopay_secret_key');

    if (!merchantIdSetting?.value || !secretKeySetting?.value) {
      return { channels: [] };
    }

    const tokopay = createTokopayClient(merchantIdSetting.value, secretKeySetting.value);

    try {
      const response = await tokopay.getPaymentChannels();
      return {
        channels: response.data || [],
      };
    } catch (error) {
      console.error('[Payment] Error fetching channels:', error);
      return { channels: [] };
    }
  }),
});
