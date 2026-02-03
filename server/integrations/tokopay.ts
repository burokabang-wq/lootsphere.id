import axios from 'axios';
import crypto from 'crypto';

interface TokopayOrderItem {
  product_code: string;
  name: string;
  price: number;
  product_url?: string;
  image_url?: string;
}

interface TokopayCreateOrderRequest {
  merchant_id: string;
  kode_channel: string;
  reff_id: string;
  amount: number;
  customer_name: string;
  customer_email: string;
  customer_phone?: string;
  redirect_url?: string;
  expired_ts?: number;
  items?: TokopayOrderItem[];
  signature: string;
}

interface TokopayCreateOrderResponse {
  status: string;
  message: string;
  data: {
    no_pembayaran: string;
    total_bayar: number;
    url_pembayaran: string;
    expired_ts: number;
  };
}

interface TokopayCheckStatusResponse {
  status: string;
  message: string;
  data: {
    trx_id: string;
    merchant_id: string;
    reff_id: string;
    kode_channel: string;
    customer_name: string;
    customer_email: string;
    customer_phone: string;
    amount: number;
    fee: number;
    total_bayar: number;
    status_trx: string;
    paid_at: string;
    created_at: string;
  };
}

export class TokopayClient {
  private merchantId: string;
  private secretKey: string;
  private baseUrl = 'https://api.tokopay.id/v1';

  constructor(merchantId: string, secretKey: string) {
    this.merchantId = merchantId;
    this.secretKey = secretKey;
  }

  private generateSignature(data: string): string {
    return crypto
      .createHmac('sha256', this.secretKey)
      .update(data)
      .digest('hex');
  }

  async getPaymentChannels(): Promise<any> {
    try {
      const response = await axios.get(`${this.baseUrl}/merchant/payment-channel`, {
        headers: {
          'Content-Type': 'application/json',
        },
      });

      return response.data;
    } catch (error) {
      console.error('[Tokopay] Error fetching payment channels:', error);
      throw error;
    }
  }

  async createOrder(params: {
    kodeChannel: string;
    reffId: string;
    amount: number;
    customerName: string;
    customerEmail: string;
    customerPhone?: string;
    redirectUrl?: string;
    expiredMinutes?: number;
    items?: TokopayOrderItem[];
  }): Promise<TokopayCreateOrderResponse> {
    try {
      const expiredTs = params.expiredMinutes 
        ? Math.floor(Date.now() / 1000) + (params.expiredMinutes * 60)
        : Math.floor(Date.now() / 1000) + (60 * 60); // Default 1 hour

      const signatureData = `${this.merchantId}:${params.kodeChannel}:${params.amount}:${params.reffId}`;
      const signature = this.generateSignature(signatureData);

      const data: TokopayCreateOrderRequest = {
        merchant_id: this.merchantId,
        kode_channel: params.kodeChannel,
        reff_id: params.reffId,
        amount: params.amount,
        customer_name: params.customerName,
        customer_email: params.customerEmail,
        customer_phone: params.customerPhone,
        redirect_url: params.redirectUrl,
        expired_ts: expiredTs,
        items: params.items,
        signature,
      };

      const response = await axios.post(`${this.baseUrl}/order`, data, {
        headers: {
          'Content-Type': 'application/json',
        },
      });

      return response.data;
    } catch (error: any) {
      console.error('[Tokopay] Error creating order:', error.message);
      throw error;
    }
  }

  async checkOrderStatus(reffId: string): Promise<TokopayCheckStatusResponse> {
    try {
      const signatureData = `${this.merchantId}:${reffId}`;
      const signature = this.generateSignature(signatureData);

      const response = await axios.get(
        `${this.baseUrl}/order?merchant_id=${this.merchantId}&reff_id=${reffId}&signature=${signature}`,
        {
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      return response.data;
    } catch (error) {
      console.error('[Tokopay] Error checking order status:', error);
      throw error;
    }
  }

  async handleCallback(callbackData: any): Promise<boolean> {
    try {
      const { merchant_id, reff_id, amount, signature } = callbackData;
      
      const signatureData = `${merchant_id}:${reff_id}:${amount}`;
      const expectedSignature = this.generateSignature(signatureData);

      return signature === expectedSignature;
    } catch (error) {
      console.error('[Tokopay] Error handling callback:', error);
      return false;
    }
  }
}

export function createTokopayClient(merchantId: string, secretKey: string): TokopayClient {
  return new TokopayClient(merchantId, secretKey);
}
