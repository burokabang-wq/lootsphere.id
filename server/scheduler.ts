import { CronJob } from 'cron';
import * as db from './db';
import { createDigiflazzClient } from './integrations/digiflazz';

let syncJob: CronJob | null = null;

/**
 * Start the auto-sync scheduler
 * Syncs products from Digiflazz every hour
 */
export async function startScheduler() {
  // Check if scheduler is enabled
  const schedulerEnabled = await db.getSetting('auto_sync_enabled');
  if (schedulerEnabled?.value !== 'true') {
    console.log('[Scheduler] Auto-sync is disabled');
    return;
  }

  // Get sync interval (default: 1 hour)
  const syncInterval = await db.getSetting('auto_sync_interval');
  const intervalHours = syncInterval?.value ? parseInt(syncInterval.value) : 1;

  // Stop existing job if any
  if (syncJob) {
    syncJob.stop();
  }

  // Create cron expression for every N hours
  // Format: "0 0 */N * * *" = every N hours at minute 0
  const cronExpression = `0 0 */${intervalHours} * * *`;

  console.log(`[Scheduler] Starting auto-sync scheduler (every ${intervalHours} hour(s))`);

  syncJob = new CronJob(
    cronExpression,
    async () => {
      console.log('[Scheduler] Running auto-sync...');
      try {
        await syncProducts();
        console.log('[Scheduler] Auto-sync completed successfully');
      } catch (error) {
        console.error('[Scheduler] Auto-sync failed:', error);
      }
    },
    null, // onComplete
    true, // start
    'Asia/Jakarta' // timezone
  );
}

/**
 * Stop the scheduler
 */
export function stopScheduler() {
  if (syncJob) {
    syncJob.stop();
    syncJob = null;
    console.log('[Scheduler] Stopped');
  }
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
  const products = await digiflazz.getPriceList();
  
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

      // Find or create brand
      let brand = await db.getBrandBySlug(product.brand.toLowerCase().replace(/\s+/g, '-'));
      if (!brand) {
        brand = await db.createBrand({
          name: product.brand,
          slug: product.brand.toLowerCase().replace(/\s+/g, '-'),
          categoryId: category.id,
          description: `${product.brand} top-up`,
        });
      }

      // Calculate selling price with markup
      const basePrice = product.price;
      const sellingPrice = basePrice + (basePrice * markupPercentage / 100);

      // Check if product exists
      const existingProduct = await db.getProductByDigiflazzSku(product.buyer_sku_code);

      if (existingProduct) {
        // Update existing product
        await db.updateProduct(existingProduct.id, {
          name: product.product_name,
          basePrice: basePrice.toString(),
          sellingPrice: sellingPrice.toString(),
          stock: product.unlimited_stock ? 999999 : product.stock,
          isActive: product.buyer_product_status && product.seller_product_status,
        });
      } else {
        // Create new product
        await db.createProduct({
          brandId: brand.id,
          name: product.product_name,
          slug: `${brand.slug}-${product.buyer_sku_code.toLowerCase()}`,
          description: product.desc || product.product_name,
          basePrice: basePrice.toString(),
          sellingPrice: sellingPrice.toString(),
          stock: product.unlimited_stock ? 999999 : product.stock,
          digiflazzSku: product.buyer_sku_code,
          isActive: true,
        });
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
