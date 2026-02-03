import nodemailer from 'nodemailer';
import * as db from '../db';

export interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  type?: 'order_confirmation' | 'payment_confirmed' | 'order_completed';
}

export async function sendEmail(options: EmailOptions): Promise<boolean> {
  try {
    // Check if this email type is enabled
    if (options.type) {
      const emailEnabled = await db.getSetting(`email_${options.type}`);
      if (emailEnabled?.value === 'false') {
        console.log(`[Email] ${options.type} is disabled, skipping email send`);
        return false;
      }
    }

    // Get SMTP settings from database
    const smtpHost = await db.getSetting('smtp_host');
    const smtpPort = await db.getSetting('smtp_port');
    const smtpUser = await db.getSetting('smtp_user');
    const smtpPassword = await db.getSetting('smtp_password');
    const smtpFrom = await db.getSetting('smtp_from');

    if (!smtpHost?.value || !smtpPort?.value || !smtpUser?.value || !smtpPassword?.value) {
      console.warn('[Email] SMTP not configured, skipping email send');
      return false;
    }

    // Create transporter
    const transporter = nodemailer.createTransport({
      host: smtpHost.value,
      port: parseInt(smtpPort.value),
      secure: parseInt(smtpPort.value) === 465, // true for 465, false for other ports
      auth: {
        user: smtpUser.value,
        pass: smtpPassword.value,
      },
    });

    // Send email with display name
    const fromEmail = smtpFrom?.value || smtpUser.value;
    await transporter.sendMail({
      from: `"Lootsphere ID" <${fromEmail}>`,
      to: options.to,
      subject: options.subject,
      html: options.html,
    });

    console.log(`[Email] Sent to ${options.to}: ${options.subject}`);
    return true;
  } catch (error) {
    console.error('[Email] Failed to send:', error);
    return false;
  }
}

export async function generateOrderConfirmationEmail(data: {
  orderNumber: string;
  customerName: string;
  productName: string;
  amount: number;
}): Promise<string> {
  // Get website URL and logo from settings
  const websiteUrl = (await db.getSetting('website_url'))?.value || 'https://lootsphere.my.id';
  const logoUrl = (await db.getSetting('logo_url'))?.value || process.env.VITE_APP_LOGO || 'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=200';
  const storeName = (await db.getSetting('store_name'))?.value || 'Lootsphere ID';
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
        .order-details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
        .detail-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #e5e7eb; }
        .detail-label { font-weight: bold; color: #6b7280; }
        .detail-value { color: #111827; }
        .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 14px; }
        .button { display: inline-block; background: #10b981; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <img src="${logoUrl}" alt="${storeName}" style="max-width: 120px; height: auto; margin-bottom: 20px; border-radius: 8px;" />
          <h1>✅ Pesanan Dikonfirmasi!</h1>
          <p>Terima kasih telah berbelanja di ${storeName}</p>
        </div>
        <div class="content">
          <p>Halo ${data.customerName},</p>
          <p>Pesanan Anda telah diterima dan sedang diproses. Berikut detail pesanan Anda:</p>
          
          <div class="order-details">
            <div class="detail-row">
              <span class="detail-label">Nomor Pesanan:</span>
              <span class="detail-value">${data.orderNumber}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Produk:</span>
              <span class="detail-value">${data.productName}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Total:</span>
              <span class="detail-value">Rp ${data.amount.toLocaleString('id-ID')}</span>
            </div>
          </div>

          <p>Silakan selesaikan pembayaran untuk memproses pesanan ini. Anda akan menerima email lain setelah pembayaran dikonfirmasi.</p>
          
          <div style="text-align: center;">
            <a href="${websiteUrl}/check-transaction" class="button">Lacak Pesanan Anda</a>
          </div>
        </div>
        <div class="footer">
          <p>${storeName} - Store Top-Up Game & Voucher Digital Terpercaya</p>
          <p>Harga Termurah, Proses Cepat, Aman Terpercaya</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

export async function generatePaymentConfirmedEmail(data: {
  orderNumber: string;
  customerName: string;
  productName: string;
  amount: number;
}): Promise<string> {
  // Get website URL and logo from settings
  const websiteUrl = (await db.getSetting('website_url'))?.value || 'https://lootsphere.my.id';
  const logoUrl = (await db.getSetting('logo_url'))?.value || process.env.VITE_APP_LOGO || 'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=200';
  const storeName = (await db.getSetting('store_name'))?.value || 'Lootsphere ID';
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
        .order-details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
        .detail-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #e5e7eb; }
        .detail-label { font-weight: bold; color: #6b7280; }
        .detail-value { color: #111827; }
        .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 14px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <img src="${logoUrl}" alt="${storeName}" style="max-width: 120px; height: auto; margin-bottom: 20px; border-radius: 8px;" />
          <h1>💳 Pembayaran Dikonfirmasi!</h1>
          <p>Pembayaran Anda telah diterima</p>
        </div>
        <div class="content">
          <p>Halo ${data.customerName},</p>
          <p>Kabar baik! Pembayaran Anda telah dikonfirmasi dan kami sedang memproses pesanan Anda.</p>
          
          <div class="order-details">
            <div class="detail-row">
              <span class="detail-label">Nomor Pesanan:</span>
              <span class="detail-value">${data.orderNumber}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Produk:</span>
              <span class="detail-value">${data.productName}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Total Dibayar:</span>
              <span class="detail-value">Rp ${data.amount.toLocaleString('id-ID')}</span>
            </div>
          </div>

          <p>Top-up Anda sedang diproses dan Anda akan menerima kode voucher atau serial number segera melalui email.</p>
        </div>
        <div class="footer">
          <p>${storeName} - Store Top-Up Game & Voucher Digital Terpercaya</p>
          <p>Harga Termurah, Proses Cepat, Aman Terpercaya</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

export async function generateOrderCompletedEmail(data: {
  orderNumber: string;
  customerName: string;
  productName: string;
  serialNumber: string;
}): Promise<string> {
  // Get website URL and logo from settings
  const websiteUrl = (await db.getSetting('website_url'))?.value || 'https://lootsphere.my.id';
  const logoUrl = (await db.getSetting('logo_url'))?.value || process.env.VITE_APP_LOGO || 'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=200';
  const storeName = (await db.getSetting('store_name'))?.value || 'Lootsphere ID';
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
        .order-details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
        .detail-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #e5e7eb; }
        .detail-label { font-weight: bold; color: #6b7280; }
        .detail-value { color: #111827; }
        .sn-box { background: #fef3c7; border: 2px dashed #f59e0b; padding: 20px; border-radius: 8px; text-align: center; margin: 20px 0; }
        .sn-code { font-size: 24px; font-weight: bold; color: #92400e; letter-spacing: 2px; font-family: monospace; }
        .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 14px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <img src="${logoUrl}" alt="${storeName}" style="max-width: 120px; height: auto; margin-bottom: 20px; border-radius: 8px;" />
          <h1>🎉 Pesanan Selesai!</h1>
          <p>Kode voucher Anda sudah siap</p>
        </div>
        <div class="content">
          <p>Halo ${data.customerName},</p>
          <p>Pesanan Anda telah selesai diproses! Berikut kode voucher Anda:</p>
          
          <div class="sn-box">
            <p style="margin: 0 0 10px 0; color: #92400e; font-weight: bold;">Kode Voucher Anda:</p>
            <div class="sn-code">${data.serialNumber}</div>
          </div>

          <div class="order-details">
            <div class="detail-row">
              <span class="detail-label">Nomor Pesanan:</span>
              <span class="detail-value">${data.orderNumber}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Produk:</span>
              <span class="detail-value">${data.productName}</span>
            </div>
          </div>

          <p><strong>Penting:</strong> Harap simpan kode ini dengan baik. Anda dapat menggunakannya untuk redeem pembelian Anda di game.</p>
          <p>Terima kasih telah berbelanja dengan kami! Kami berharap dapat melayani Anda lagi.</p>
        </div>
        <div class="footer">
          <p>${storeName} - Store Top-Up Game & Voucher Digital Terpercaya</p>
          <p>Harga Termurah, Proses Cepat, Aman Terpercaya</p>
        </div>
      </div>
    </body>
    </html>
  `;
}
