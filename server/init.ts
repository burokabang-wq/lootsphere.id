import * as db from './db';

export async function initializeSettings() {
  console.log('[Init] Initializing default settings...');

  const defaultSettings = [
    // Digiflazz Settings
    {
      key: 'digiflazz_username',
      value: 'yegiyugZ9B0W',
      description: 'Digiflazz API Username',
      category: 'digiflazz',
      isPublic: false,
    },
    {
      key: 'digiflazz_api_key',
      value: 'a73314ec-a785-5326-9b8e-c380ea27f051',
      description: 'Digiflazz Production API Key',
      category: 'digiflazz',
      isPublic: false,
    },
    {
      key: 'digiflazz_auto_sync_enabled',
      value: 'true',
      description: 'Enable automatic product sync from Digiflazz',
      category: 'digiflazz',
      isPublic: false,
    },
    {
      key: 'digiflazz_sync_interval_hours',
      value: '1',
      description: 'Auto-sync interval in hours',
      category: 'digiflazz',
      isPublic: false,
    },

    // Tokopay Settings
    {
      key: 'tokopay_merchant_id',
      value: 'M240921UISTD364',
      description: 'Tokopay Merchant ID',
      category: 'tokopay',
      isPublic: false,
    },
    {
      key: 'tokopay_secret_key',
      value: 'c9f017a2d7588b097441a01dbdcd540a5bf60a250ef0f5c7759140a918ff1781',
      description: 'Tokopay Secret Key',
      category: 'tokopay',
      isPublic: false,
    },

    // Store Settings
    {
      key: 'store_name',
      value: 'Lootsphere ID',
      description: 'Store name displayed on website',
      category: 'store',
      isPublic: true,
    },
    {
      key: 'store_logo_url',
      value: '',
      description: 'Store logo URL',
      category: 'store',
      isPublic: true,
    },
    {
      key: 'store_banner_url',
      value: '',
      description: 'Homepage banner URL',
      category: 'store',
      isPublic: true,
    },
    {
      key: 'store_whatsapp',
      value: '',
      description: 'Company WhatsApp number',
      category: 'store',
      isPublic: true,
    },
    {
      key: 'store_description',
      value: 'Top Up All Games - Murah, Cepat, dan Aman',
      description: 'Store description/tagline',
      category: 'store',
      isPublic: true,
    },

    // Pricing Settings
    {
      key: 'default_markup_percentage',
      value: '5',
      description: 'Default markup percentage for products',
      category: 'pricing',
      isPublic: false,
    },

    // Notification Settings
    {
      key: 'discord_webhook_url',
      value: '',
      description: 'Discord webhook URL for notifications',
      category: 'notifications',
      isPublic: false,
    },
    {
      key: 'discord_notifications_enabled',
      value: 'false',
      description: 'Enable Discord notifications',
      category: 'notifications',
      isPublic: false,
    },
  ];

  try {
    for (const setting of defaultSettings) {
      await db.upsertSetting(
        setting.key,
        setting.value,
        setting.description,
        setting.category,
        setting.isPublic
      );
    }
    console.log('[Init] Default settings initialized successfully');
  } catch (error) {
    console.error('[Init] Error initializing settings:', error);
  }
}

export async function initializeCategories() {
  console.log('[Init] Initializing default categories...');

  const defaultCategories = [
    {
      name: 'Games',
      slug: 'games',
      description: '100+ Game Populer',
      icon: 'gamepad',
      displayOrder: 1,
    },
    {
      name: 'Vouchers',
      slug: 'vouchers',
      description: 'Gift Card & Voucher Digital',
      icon: 'gift',
      displayOrder: 2,
    },
    {
      name: 'PPOB',
      slug: 'ppob',
      description: 'Pulsa, Token PLN, dan Tagihan',
      icon: 'credit-card',
      displayOrder: 3,
    },
  ];

  try {
    for (const category of defaultCategories) {
      const existing = await db.getCategoryBySlug(category.slug);
      if (!existing) {
        await db.createCategory(category);
      }
    }
    console.log('[Init] Default categories initialized successfully');
  } catch (error) {
    console.error('[Init] Error initializing categories:', error);
  }
}

export async function runInitialization() {
  await initializeSettings();
  await initializeCategories();
}
