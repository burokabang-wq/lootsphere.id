import axios from 'axios';

export interface DiscordEmbedField {
  name: string;
  value: string;
  inline?: boolean;
}

export interface DiscordEmbed {
  title?: string;
  description?: string;
  color?: number;
  fields?: DiscordEmbedField[];
  footer?: {
    text: string;
  };
  timestamp?: string;
}

export interface DiscordWebhookPayload {
  content?: string;
  embeds?: DiscordEmbed[];
}

export async function sendDiscordNotification(webhookUrl: string, payload: DiscordWebhookPayload): Promise<boolean> {
  if (!webhookUrl || !webhookUrl.startsWith('https://discord.com/api/webhooks/')) {
    console.error('[Discord] Invalid webhook URL');
    return false;
  }

  try {
    await axios.post(webhookUrl, payload, {
      headers: {
        'Content-Type': 'application/json',
      },
    });
    return true;
  } catch (error: any) {
    console.error('[Discord] Failed to send notification:', error.response?.data || error.message);
    return false;
  }
}

export function createOrderNotificationEmbed(order: {
  orderNumber: string;
  productName: string;
  totalAmount: number | string;
  customerEmail: string;
  customerName: string;
  status: string;
}): DiscordEmbed {
  const amount = typeof order.totalAmount === 'string' 
    ? parseFloat(order.totalAmount) 
    : order.totalAmount;

  return {
    title: '🎮 New Order Received!',
    description: `Order **${order.orderNumber}** has been placed`,
    color: 0x00ff00, // Green color
    fields: [
      {
        name: '📦 Product',
        value: order.productName,
        inline: true,
      },
      {
        name: '💰 Amount',
        value: `Rp ${amount.toLocaleString('id-ID')}`,
        inline: true,
      },
      {
        name: '👤 Customer',
        value: order.customerName,
        inline: false,
      },
      {
        name: '📧 Email',
        value: order.customerEmail,
        inline: false,
      },
      {
        name: '📊 Status',
        value: order.status.toUpperCase(),
        inline: true,
      },
    ],
    footer: {
      text: 'Lootsphere ID',
    },
    timestamp: new Date().toISOString(),
  };
}

export function createPaymentSuccessEmbed(order: {
  orderNumber: string;
  productName: string;
  totalAmount: number | string;
  customerName: string;
}): DiscordEmbed {
  const amount = typeof order.totalAmount === 'string' 
    ? parseFloat(order.totalAmount) 
    : order.totalAmount;

  return {
    title: '✅ Payment Confirmed!',
    description: `Payment for order **${order.orderNumber}** has been confirmed`,
    color: 0x0099ff, // Blue color
    fields: [
      {
        name: '📦 Product',
        value: order.productName,
        inline: true,
      },
      {
        name: '💰 Amount',
        value: `Rp ${amount.toLocaleString('id-ID')}`,
        inline: true,
      },
      {
        name: '👤 Customer',
        value: order.customerName,
        inline: false,
      },
    ],
    footer: {
      text: 'Lootsphere ID',
    },
    timestamp: new Date().toISOString(),
  };
}

export function createNewChatEmbed(chat: {
  sessionId: string;
  customerName: string;
  timestamp: string;
  websiteUrl?: string;
}): DiscordEmbed {
  // If websiteUrl already includes /admin/chat, use it directly, otherwise append it
  let adminChatUrl = 'https://your-website.com/admin/chat';
  if (chat.websiteUrl) {
    if (chat.websiteUrl.includes('/admin/chat')) {
      adminChatUrl = `${chat.websiteUrl}?session=${encodeURIComponent(chat.sessionId)}`;
    } else {
      adminChatUrl = `${chat.websiteUrl}/admin/chat?session=${encodeURIComponent(chat.sessionId)}`;
    }
  }

  return {
    title: '💬 New Chat Session',
    description: `A new customer has started a chat session\n\n**[🔗 Click here to respond](${adminChatUrl})**`,
    color: 0x9b59b6, // Purple color
    fields: [
      {
        name: '🆔 Session ID',
        value: chat.sessionId,
        inline: false,
      },
      {
        name: '👤 Customer',
        value: chat.customerName,
        inline: true,
      },
    ],
    footer: {
      text: 'Lootsphere ID - Live Chat',
    },
    timestamp: chat.timestamp,
  };
}

export function createOrderCompletedEmbed(order: {
  orderNumber: string;
  productName: string;
  totalAmount: number | string;
  customerName: string;
  digiflazzSn?: string;
}): DiscordEmbed {
  const amount = typeof order.totalAmount === 'string' 
    ? parseFloat(order.totalAmount) 
    : order.totalAmount;

  const fields: DiscordEmbedField[] = [
    {
      name: '📦 Product',
      value: order.productName,
      inline: true,
    },
    {
      name: '💰 Amount',
      value: `Rp ${amount.toLocaleString('id-ID')}`,
      inline: true,
    },
    {
      name: '👤 Customer',
      value: order.customerName,
      inline: false,
    },
  ];

  if (order.digiflazzSn) {
    fields.push({
      name: '🎫 Serial Number',
      value: `\`${order.digiflazzSn}\``,
      inline: false,
    });
  }

  return {
    title: '🎉 Order Completed!',
    description: `Order **${order.orderNumber}** has been successfully completed`,
    color: 0xffaa00, // Orange color
    fields,
    footer: {
      text: 'Lootsphere ID',
    },
    timestamp: new Date().toISOString(),
  };
}
