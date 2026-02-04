import * as db from './db';
import { createDigiflazzClient } from './integrations/digiflazz';

let syncCheckInterval: NodeJS.Timeout | null = null;
let isSyncing = false; // Lock to prevent concurrent syncs

/**
 * Start the auto-sync scheduler
 * Uses database-persisted last sync time to determine when to sync
 */
export async function startScheduler() {
  // Stop existing scheduler if running
  if (syncCheckInterval) {
    clearInterval(syncCheckInterval);
    syncCheckInterval = null;
  }

  console.log('[Scheduler] Starting auto-sync scheduler with database-persisted state');

  // Check every 5 minutes if it's time to sync
  // This is just a check interval, not the actual sync interval
  const CHECK_INTERVAL_MS = 5 * 60 * 1000; // 5 minutes
  
  syncCheckInterval = setInterval(async () => {
    try {
      await checkAndSync();
    } catch (error) {
      console.error('[Scheduler] Error in sync check:', error);
    }
  }, CHECK_INTERVAL_MS);
  
  // Also do an initial check (but don't sync immediately)
  setTimeout(() => checkAndSync(), 10000); // Check after 10 seconds
  
  console.log('[Scheduler] Scheduler started. Will check every 5 minutes if sync is needed.');
}

/**
 * Check if it's time to sync based on last sync time and configured interval
 */
async function checkAndSync() {
  // Prevent concurrent syncs
  if (isSyncing) {
    console.log('[Scheduler] Sync already in progress, skipping check');
    return;
  }
  
  try {
    // Get configured interval from settings
    const intervalSetting = await db.getSetting('auto_sync_interval');
    const intervalMs = parseInt(intervalSetting?.value || '86400000', 10); // default 24 hours
    
    // Get last sync time from settings
    const lastSyncSetting = await db.getSetting('last_auto_sync_time');
    const lastSyncTime = lastSyncSetting?.value ? parseInt(lastSyncSetting.value, 10) : 0;
    
    const now = Date.now();
    const timeSinceLastSync = now - lastSyncTime;
    
    // Check if it's time to sync
    if (timeSinceLastSync >= intervalMs) {
      const hoursSinceSync = (timeSinceLastSync / 1000 / 60 / 60).toFixed(2);
      console.log(`[Scheduler] Time to sync! Last sync was ${hoursSinceSync} hours ago`);
      
      isSyncing = true;
      const result = await syncProducts();
      console.log(`[Scheduler] Sync completed: ${result.syncedCount} products synced, ${result.errorCount} errors`);
      
      // Update last sync time
      await db.upsertSetting('last_auto_sync_time', now.toString());
      
      isSyncing = false;
    } else {
      const hoursUntilSync = ((intervalMs - timeSinceLastSync) / 1000 / 60 / 60).toFixed(2);
      console.log(`[Scheduler] No sync needed. Next sync in ${hoursUntilSync} hours`);
    }
  } catch (error) {
    isSyncing = false;
    throw error;
  }
}

/**
 * Stop the scheduler
 */
export function stopScheduler() {
  if (syncCheckInterval) {
    clearInterval(syncCheckInterval);
    syncCheckInterval = null;
    console.log('[Scheduler] Stopped');
  }
}

/**
 * Restart the scheduler with new interval (called when settings change)
 */
export async function restartScheduler() {
  console.log('[Scheduler] Restarting with new settings...');
  await startScheduler();
}

/**
 * Get current scheduler status
 */
export async function getSchedulerStatus() {
  const intervalSetting = await db.getSetting('auto_sync_interval');
  const intervalMs = parseInt(intervalSetting?.value || '86400000', 10);
  const lastSyncSetting = await db.getSetting('last_auto_sync_time');
  const lastSyncTime = lastSyncSetting?.value ? parseInt(lastSyncSetting.value, 10) : 0;
  
  return {
    isRunning: syncCheckInterval !== null,
    isSyncing,
    intervalMs,
    intervalMinutes: intervalMs / 1000 / 60,
    intervalHours: intervalMs / 1000 / 60 / 60,
    lastSyncTime: lastSyncTime > 0 ? new Date(lastSyncTime) : null,
    nextSyncTime: lastSyncTime > 0 ? new Date(lastSyncTime + intervalMs) : null,
  };
}

/**
 * Sync products from Digiflazz
 */
async function syncProducts() {
  // Get Digiflazz credentials
  const usernameSetting = await db.getSetting('digiflazz_username');
  const apiKeySetting = await db.getSetting('digiflazz_api_key');

  if (!usernameSetting?.value || !apiKeySetting?.value) {
    throw new Error('Digiflazz credentials not configured');
  }

  // Get markup percentage
  const markupSetting = await db.getSetting('markup_percentage');
  const markupPercentage = markupSetting?.value ? parseFloat(markupSetting.value) : 0;

  // Create Digiflazz client
  const digiflazz = createDigiflazzClient(usernameSetting.value, apiKeySetting.value);

  // Fetch products
  const productsData = await digiflazz.getPriceList();
  
  // Ensure products is an array
  if (!Array.isArray(productsData)) {
    console.error('[Scheduler] Invalid response from Digiflazz API: products is not an array');
    throw new Error('Invalid response from Digiflazz API');
  }
  
  const products = productsData;
  
  let syncedCount = 0;
  let errorCount = 0;

  for (const product of products) {
    try {
      // Only sync active products
      if (!product.buyer_product_status || !product.seller_product_status) {
        continue;
      }

      // Find or create category
      let category = await db.getCategoryBySlug(product.category.toLowerCase().replace(/\s+/g, '-'));
      if (!category) {
        category = await db.createCategory({
          name: product.category,
          slug: product.category.toLowerCase().replace(/\s+/g, '-'),
          description: `${product.category} products`,
        });
      }

      // Find or create brand (upsert to prevent duplicates)
      const brandSlug = product.brand.toLowerCase().replace(/\s+/g, '-');
      let brand = await db.getBrandBySlug(brandSlug);
      if (!brand) {
        brand = await db.createBrand({
          name: product.brand,
          slug: brandSlug,
          categoryId: category.id,
          description: `${product.brand} top-up`,
        });
      } else {
        // Update brand category if it changed
        if (brand.categoryId !== category.id) {
          await db.updateBrand(brand.id, { categoryId: category.id });
          brand.categoryId = category.id;
        }
      }

      // Calculate selling price with markup
      const basePrice = product.price;
      const sellingPrice = basePrice + (basePrice * markupPercentage / 100);

      // Check if product exists by digiflazzSku (unique identifier)
      const existingProduct = await db.getProductByDigiflazzSku(product.buyer_sku_code);

      // Auto-generate product description
      const autoDescription = `Top up ${brand.name} ${product.product_name} dengan harga termurah dan proses tercepat. Dapatkan ${product.product_name} secara instan setelah pembayaran berhasil. Aman, terpercaya, dan tersedia 24/7.`;

      if (existingProduct) {
        // Update existing product (upsert)
        await db.updateProduct(existingProduct.id, {
          name: product.product_name,
          basePrice: basePrice.toString(),
          sellingPrice: sellingPrice.toString(),
          stock: product.unlimited_stock ? 999999 : product.stock,
          isActive: product.buyer_product_status && product.seller_product_status,
          description: autoDescription,
        });
        // console.log(`[Scheduler] Updated product: ${brand.name} - ${product.product_name}`);
      } else {
        // Create new product only if it doesn't exist
        try {
          await db.createProduct({
            brandId: brand.id,
            name: product.product_name,
            slug: `${brand.slug}-${product.buyer_sku_code.toLowerCase()}`,
            description: autoDescription,
            basePrice: basePrice.toString(),
            sellingPrice: sellingPrice.toString(),
            stock: product.unlimited_stock ? 999999 : product.stock,
            digiflazzSku: product.buyer_sku_code,
            isActive: true,
          });
          
          console.log(`[Scheduler] New product created: ${brand.name} - ${product.product_name} (SKU: ${product.buyer_sku_code})`);
        } catch (createError: any) {
          // If duplicate key error (unique constraint violation), skip
          if (createError.code === 'ER_DUP_ENTRY' || createError.message?.includes('Duplicate entry')) {
            console.log(`[Scheduler] Product already exists (duplicate SKU detected): ${product.buyer_sku_code}, skipping...`);
          } else {
            throw createError; // Re-throw other errors
          }
        }
      }

      syncedCount++;
    } catch (error) {
      console.error(`[Scheduler] Error syncing product ${product.buyer_sku_code}:`, error);
      errorCount++;
    }
  }

  // Log sync result
  await db.createSyncLog({
    syncType: 'digiflazz_products',
    status: errorCount > 0 ? 'partial' : 'success',
    productsAdded: syncedCount,
    productsUpdated: 0,
    errorMessage: errorCount > 0 ? `${errorCount} products failed to sync` : undefined,
    startedAt: new Date(),
    completedAt: new Date(),
  });

  return { syncedCount, errorCount };
}
