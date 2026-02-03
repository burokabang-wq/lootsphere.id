import axios from 'axios';
import crypto from 'crypto';

interface DigiflazzProduct {
  product_name: string;
  category: string;
  brand: string;
  type: string;
  seller_name: string;
  price: number;
  buyer_sku_code: string;
  buyer_product_status: boolean;
  seller_product_status: boolean;
  unlimited_stock: boolean;
  stock: number;
  multi: boolean;
  start_cut_off: string;
  end_cut_off: string;
  desc: string;
}

interface DigiflazzTopUpRequest {
  username: string;
  buyer_sku_code: string;
  customer_no: string;
  ref_id: string;
  sign: string;
}

interface DigiflazzTopUpResponse {
  data: {
    ref_id: string;
    customer_no: string;
    buyer_sku_code: string;
    message: string;
    status: string;
    rc: string;
    sn: string;
    buyer_last_saldo: number;
    price: number;
  };
}

export class DigiflazzClient {
  private username: string;
  private apiKey: string;
  private baseUrl = 'https://api.digiflazz.com/v1';

  constructor(username: string, apiKey: string) {
    this.username = username;
    this.apiKey = apiKey;
  }

  private generateSign(data: any): string {
    const signString = this.username + this.apiKey + JSON.stringify(data);
    return crypto.createHash('md5').update(signString).digest('hex');
  }

  async getPriceList(): Promise<DigiflazzProduct[]> {
    try {
      const data = {
        cmd: 'prepaid',
        username: this.username,
        sign: this.generateSign({ cmd: 'prepaid', username: this.username }),
      };

      const response = await axios.post(`${this.baseUrl}/price-list`, data, {
        headers: {
          'Content-Type': 'application/json',
        },
      });

      // Check for API error responses
      if (response.data.rc && response.data.rc !== '00') {
        throw new Error(`Digiflazz API Error (${response.data.rc}): ${response.data.message || 'Unknown error'}`);
      }

      return response.data.data || [];
    } catch (error) {
      console.error('[Digiflazz] Error fetching price list:', error);
      throw error;
    }
  }

  async checkBalance(): Promise<number> {
    try {
      // Formula: md5(username + apiKey + "depo")
      const signString = this.username + this.apiKey + 'depo';
      const sign = crypto.createHash('md5').update(signString).digest('hex');
      
      const data = {
        cmd: 'deposit',
        username: this.username,
        sign,
      };

      const response = await axios.post(`${this.baseUrl}/cek-saldo`, data, {
        headers: {
          'Content-Type': 'application/json',
        },
      });

      return response.data.data?.deposit || 0;
    } catch (error: any) {
      console.error('[Digiflazz] Error checking balance:', error.message);
      throw error;
    }
  }

  async topUp(params: {
    buyerSkuCode: string;
    customerNo: string;
    refId: string;
  }): Promise<DigiflazzTopUpResponse> {
    try {
      const data: DigiflazzTopUpRequest = {
        username: this.username,
        buyer_sku_code: params.buyerSkuCode,
        customer_no: params.customerNo,
        ref_id: params.refId,
        sign: this.generateSign({
          username: this.username,
          buyer_sku_code: params.buyerSkuCode,
          customer_no: params.customerNo,
          ref_id: params.refId,
        }),
      };

      const response = await axios.post(`${this.baseUrl}/transaction`, data, {
        headers: {
          'Content-Type': 'application/json',
        },
      });

      return response.data;
    } catch (error) {
      console.error('[Digiflazz] Error processing top-up:', error);
      throw error;
    }
  }

  async checkTransactionStatus(refId: string): Promise<any> {
    try {
      const data = {
        cmd: 'status-pasca',
        username: this.username,
        ref_id: refId,
        sign: this.generateSign({
          cmd: 'status-pasca',
          username: this.username,
          ref_id: refId,
        }),
      };

      const response = await axios.post(`${this.baseUrl}/transaction`, data, {
        headers: {
          'Content-Type': 'application/json',
        },
      });

      return response.data;
    } catch (error) {
      console.error('[Digiflazz] Error checking transaction status:', error);
      throw error;
    }
  }
}

export function createDigiflazzClient(username: string, apiKey: string): DigiflazzClient {
  return new DigiflazzClient(username, apiKey);
}
