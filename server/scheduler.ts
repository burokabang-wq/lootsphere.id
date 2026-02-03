import * as db from './db';
import { createDigiflazzClient } from './integrations/digiflazz';

let syncInterval: NodeJS.Timeout | null = null;
let currentIntervalMs: number = 3600000; // default 1 hour

/**
 * Start the auto-sync scheduler
 * Syncs products from Digiflazz based on configurable interval
 */
export async function startScheduler() {
  // Stop existing scheduler if running
  if (syncInterval) {
    clearInterval(syncInterval);
    syncInterval = null;
  }

  // Get interval from settings (in milliseconds)
  const intervalSetting = await db.getSetting('auto_sync_interval');
  currentIntervalMs = parseInt(intervalSetting?.value || '3600000', 10);

  const intervalMinutes = currentIntervalMs / 1000 / 60;
  const intervalHours = intervalMinutes / 60;
  
  console.log(`[Scheduler] Starting auto-sync scheduler with interval: ${currentIntervalMs}ms (${intervalHours.toFixed(2)} hours)`);

  // Run initial sync
  try {
    console.log('[Scheduler] Running initial sync...');
    await syncProducts();
    console.log('[Scheduler] Initial sync completed');
  } catch (error) {
    console.error('[Scheduler] Initial sync failed:', error);
  }

  // Set up recurring sync
  syncInterval = setInterval(async () => {
    try {
      console.log('[Scheduler] Running scheduled sync...');
      await syncProducts();
      console.log('[Scheduler] Scheduled sync completed');
    } catch (error) {
      console.error('[Scheduler] Scheduled sync failed:', error);
    }
  }, currentIntervalMs);
}

/**
 * Stop the scheduler
 */
export function stopScheduler() {
  if (syncInterval) {
    clearInterval(syncInterval);
    syncInterval = null;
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
export function getSchedulerStatus() {
  return {
    isRunning: syncInterval !== null,
    intervalMs: currentIntervalMs,
    intervalMinutes: currentIntervalMs / 1000 / 60,
    intervalHours: currentIntervalMs / 1000 / 60 / 60,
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

      // Auto-generate product description
      const autoDescription = `Top up ${brand.name} ${product.product_name} dengan harga termurah dan proses tercepat. Dapatkan ${product.product_name} secara instan setelah pembayaran berhasil. Aman, terpercaya, dan tersedia 24/7.`;

      if (existingProduct) {
        // Update existing product
        await db.updateProduct(existingProduct.id, {
          name: product.product_name,
          basePrice: basePrice.toString(),
          sellingPrice: sellingPrice.toString(),
          stock: product.unlimited_stock ? 999999 : product.stock,
          isActive: product.buyer_product_status && product.seller_product_status,
          description: autoDescription,
        });
      } else {
        // Create new product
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
        
        console.log(`[Scheduler] New product created: ${brand.name} - ${product.product_name}`);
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
