import axios from 'axios';
import crypto from 'crypto';

interface TokopayOrderItem {
  product_code: string;
  name: string;
  price: number;
  product_url?: string;
  image_url?: string;
}

interface TokopayCreateOrderResponse {
  status: string;
  message?: string;
  data: {
    nomor_va?: string;
    panduan_pembayaran?: string;
    pay_url?: string;
    total_bayar: number;
    total_diterima: number;
    trx_id: string;
  };
}

interface TokopayCheckStatusResponse {
  status: string;
  message?: string;
  data?: {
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

interface TokopayCallbackData {
  merchant_id: string;
  trx_id: string;
  reff_id: string;
  status: string;
  amount: number;
  fee?: number;
  customer_name?: string;
  customer_email?: string;
  payment_channel?: string;
  paid_at?: string;
  signature: string;
}

export class TokopayClient {
  private merchantId: string;
  private secretKey: string;
  private baseUrl = 'https://api.tokopay.id/v1';

  constructor(merchantId: string, secretKey: string) {
    this.merchantId = merchantId;
    this.secretKey = secretKey;
  }

  /**
   * Generate MD5 signature according to Tokopay documentation
   * Formula: md5(merchant_id:secret:ref_id)
   */
  private generateSignature(reffId: string): string {
    const signatureData = `${this.merchantId}:${this.secretKey}:${reffId}`;
    return crypto.createHash('md5').update(signatureData).digest('hex');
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

  /**
   * Create order using simple GET method according to Tokopay documentation
   * Endpoint: GET https://api.tokopay.id/v1/order?merchant=[MERCHANT_ID]&secret=[SECRET]&ref_id=[REF_ID]&nominal=[NOMINAL]&metode=[KODE_METODE]
   */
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
      // Build query parameters according to documentation
      const queryParams = new URLSearchParams({
        merchant: this.merchantId,
        secret: this.secretKey,
        ref_id: params.reffId,
        nominal: params.amount.toString(),
        metode: params.kodeChannel,
      });

      const url = `${this.baseUrl}/order?${queryParams.toString()}`;
      
      console.log('[Tokopay] Creating order with URL:', url.replace(this.secretKey, '***'));

      const response = await axios.get(url, {
        headers: {
          'Content-Type': 'application/json',
        },
      });

      console.log('[Tokopay] Create order response:', JSON.stringify(response.data, null, 2));

      return response.data;
    } catch (error: any) {
      console.error('[Tokopay] Error creating order:', error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Check order status using GET method
   * Endpoint: GET https://api.tokopay.id/v1/order?merchant=[MERCHANT_ID]&secret=[SECRET]&ref_id=[REF_ID]
   */
  async checkOrderStatus(reffId: string): Promise<TokopayCheckStatusResponse> {
    try {
      const queryParams = new URLSearchParams({
        merchant: this.merchantId,
        secret: this.secretKey,
        ref_id: reffId,
      });

      const url = `${this.baseUrl}/order?${queryParams.toString()}`;

      const response = await axios.get(url, {
        headers: {
          'Content-Type': 'application/json',
        },
      });

      return response.data;
    } catch (error) {
      console.error('[Tokopay] Error checking order status:', error);
      throw error;
    }
  }

  /**
   * Verify callback signature according to Tokopay documentation
   * Formula: md5(merchant_id:secret:ref_id)
   */
  verifyCallbackSignature(callbackData: TokopayCallbackData): boolean {
    try {
      const expectedSignature = this.generateSignature(callbackData.reff_id);
      
      console.log('[Tokopay] Callback signature verification:', {
        received: callbackData.signature,
        expected: expectedSignature,
        match: callbackData.signature === expectedSignature,
      });

      return callbackData.signature === expectedSignature;
    } catch (error) {
      console.error('[Tokopay] Error verifying callback signature:', error);
      return false;
    }
  }

  /**
   * Handle callback webhook from Tokopay
   * @deprecated Use verifyCallbackSignature instead
   */
  async handleCallback(callbackData: any): Promise<boolean> {
    return this.verifyCallbackSignature(callbackData);
  }
}

export function createTokopayClient(merchantId: string, secretKey: string): TokopayClient {
  return new TokopayClient(merchantId, secretKey);
}
