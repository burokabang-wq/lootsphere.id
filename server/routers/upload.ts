import { z } from 'zod';
import { router, protectedProcedure } from '../_core/trpc';
import { storagePut } from '../storage';
import { randomBytes } from 'crypto';
import { getDb } from '../db';
import { products, brands } from '../../drizzle/schema';
import { eq } from 'drizzle-orm';

// Helper to generate random file suffix to prevent enumeration
function randomSuffix(): string {
  return randomBytes(8).toString('hex');
}

// Helper to validate and normalize image data
function parseBase64Image(dataUrl: string): { buffer: Buffer; mimeType: string; extension: string } {
  const matches = dataUrl.match(/^data:image\/(png|jpeg|jpg|gif|webp);base64,(.+)$/);
  if (!matches) {
    throw new Error('Invalid image data URL. Must be base64 encoded image (png, jpeg, jpg, gif, or webp)');
  }
  
  const [, extension, base64Data] = matches;
  const buffer = Buffer.from(base64Data, 'base64');
  
  // Validate file size (max 5MB)
  if (buffer.length > 5 * 1024 * 1024) {
    throw new Error('Image file size exceeds 5MB limit');
  }
  
  const mimeType = `image/${extension === 'jpg' ? 'jpeg' : extension}`;
  return { buffer, mimeType, extension };
}

export const uploadRouter = router({
  // Upload store logo
  uploadStoreLogo: protectedProcedure
    .input(z.object({
      imageData: z.string(), // base64 data URL
      fileName: z.string().optional()
    }))
    .mutation(async ({ input }) => {
      const { buffer, mimeType, extension } = parseBase64Image(input.imageData);
      
      const fileName = input.fileName || 'logo';
      const fileKey = `store/logo-${randomSuffix()}.${extension}`;
      
      const { url } = await storagePut(fileKey, buffer, mimeType);
      
      return {
        success: true,
        url,
        fileKey,
        message: 'Store logo uploaded successfully'
      };
    }),

  // Upload brand logo
  uploadBrandLogo: protectedProcedure
    .input(z.object({
      imageData: z.string(),
      brandId: z.number(),
      fileName: z.string().optional()
    }))
    .mutation(async ({ input }) => {
      const { buffer, mimeType, extension } = parseBase64Image(input.imageData);
      
      const fileName = input.fileName || `brand-${input.brandId}`;
      const fileKey = `brands/${fileName}-${randomSuffix()}.${extension}`;
      
      const { url } = await storagePut(fileKey, buffer, mimeType);
      
      return {
        success: true,
        url,
        fileKey,
        brandId: input.brandId,
        message: 'Brand logo uploaded successfully'
      };
    }),

  // Upload banner image
  uploadBanner: protectedProcedure
    .input(z.object({
      imageData: z.string(),
      bannerId: z.number().optional(),
      fileName: z.string().optional()
    }))
    .mutation(async ({ input }) => {
      const { buffer, mimeType, extension } = parseBase64Image(input.imageData);
      
      const fileName = input.fileName || `banner-${input.bannerId || 'new'}`;
      const fileKey = `banners/${fileName}-${randomSuffix()}.${extension}`;
      
      const { url } = await storagePut(fileKey, buffer, mimeType);
      
      return {
        success: true,
        url,
        fileKey,
        bannerId: input.bannerId,
        message: 'Banner image uploaded successfully'
      };
    }),

  // Upload product image
  uploadProductImage: protectedProcedure
    .input(z.object({
      imageData: z.string(),
      productId: z.number().optional(),
      fileName: z.string().optional()
    }))
    .mutation(async ({ input }) => {
      const { buffer, mimeType, extension } = parseBase64Image(input.imageData);
      
      const fileName = input.fileName || `product-${input.productId || 'new'}`;
      const fileKey = `products/${fileName}-${randomSuffix()}.${extension}`;
      
      const { url } = await storagePut(fileKey, buffer, mimeType);
      
      return {
        success: true,
        url,
        fileKey,
        productId: input.productId,
        message: 'Product image uploaded successfully'
      };
    }),

  // Generic image upload (for any purpose)
  uploadImage: protectedProcedure
    .input(z.object({
      imageData: z.string(),
      folder: z.string().optional(), // e.g., 'store', 'brands', 'banners', 'products'
      fileName: z.string().optional()
    }))
    .mutation(async ({ input }) => {
      const { buffer, mimeType, extension } = parseBase64Image(input.imageData);
      
      const folder = input.folder || 'uploads';
      const fileName = input.fileName || 'image';
      const fileKey = `${folder}/${fileName}-${randomSuffix()}.${extension}`;
      
      const { url } = await storagePut(fileKey, buffer, mimeType);
      
      return {
        success: true,
        url,
        fileKey,
        message: 'Image uploaded successfully'
      };
    }),

  // Bulk fetch product images from external sources (App Store/Google Play)
  bulkFetchProductImages: protectedProcedure
    .mutation(async () => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      
      // Import logo fetcher service
      const { fetchAppLogo } = await import('../services/logoFetcher');
      
      // Get all brands that have products without logos
      const allBrands = await db.select().from(brands);
      
      let successCount = 0;
      let failedCount = 0;
      let totalProcessed = 0;
      
      console.log(`[Bulk Fetch] Starting bulk fetch for ${allBrands.length} brands`);
      
      for (const brand of allBrands) {
        try {
          // Get products for this brand that don't have logos
          const brandProducts = await db.select()
            .from(products)
            .where(eq(products.brandId, brand.id));
          
          const productsWithoutLogo = brandProducts.filter(p => !p.logoUrl || p.logoUrl === '');
          
          if (productsWithoutLogo.length === 0) {
            continue; // Skip brands with no products needing logos
          }
          
          console.log(`[Bulk Fetch] Processing brand: ${brand.name} (${productsWithoutLogo.length} products)`);
          
          // Fetch logo from App Store/Google Play
          const logoResult = await fetchAppLogo(brand.name, 'us');
          
          if (logoResult.success && logoResult.logoUrl) {
            // Download image from external URL
            const imageResponse = await fetch(logoResult.logoUrl);
            if (!imageResponse.ok) {
              console.error(`[Bulk Fetch] Failed to download image for ${brand.name}`);
              failedCount += productsWithoutLogo.length;
              continue;
            }
            
            const imageBuffer = Buffer.from(await imageResponse.arrayBuffer());
            const extension = logoResult.logoUrl.includes('.png') ? 'png' : 'jpg';
            const mimeType = `image/${extension === 'jpg' ? 'jpeg' : extension}`;
            
            // Upload to S3
            const fileKey = `brands/${brand.name.toLowerCase().replace(/\s+/g, '-')}-${randomSuffix()}.${extension}`;
            const { url: s3Url } = await storagePut(fileKey, imageBuffer, mimeType);
            
            console.log(`[Bulk Fetch] Uploaded logo to S3: ${s3Url}`);
            
            // Update brand logo
            await db.update(brands)
              .set({ logoUrl: s3Url })
              .where(eq(brands.id, brand.id));
            
            console.log(`[Bulk Fetch] Updated brand logo for ${brand.name}`);
            
            // Update all products under this brand
            for (const product of productsWithoutLogo) {
              await db.update(products)
                .set({ logoUrl: s3Url })
                .where(eq(products.id, product.id));
              
              successCount++;
              totalProcessed++;
            }
            
            console.log(`[Bulk Fetch] Updated ${productsWithoutLogo.length} products for ${brand.name}`);
          } else {
            console.error(`[Bulk Fetch] Failed to fetch logo for ${brand.name}: ${logoResult.error}`);
            failedCount += productsWithoutLogo.length;
            totalProcessed += productsWithoutLogo.length;
          }
          
          // Add delay to avoid rate limiting (reduced to 200ms for faster processing)
          await new Promise(resolve => setTimeout(resolve, 200));
        } catch (error) {
          console.error(`[Bulk Fetch] Error processing brand ${brand.name}:`, error);
          const brandProducts = await db.select()
            .from(products)
            .where(eq(products.brandId, brand.id));
          const productsWithoutLogo = brandProducts.filter(p => !p.logoUrl || p.logoUrl === '');
          failedCount += productsWithoutLogo.length;
          totalProcessed += productsWithoutLogo.length;
        }
      }
      
      console.log(`[Bulk Fetch] Completed! Success: ${successCount}, Failed: ${failedCount}, Total: ${totalProcessed}`);
      
      return {
        success: successCount,
        failed: failedCount,
        total: totalProcessed,
        message: `Berhasil fetch ${successCount} gambar produk dari ${totalProcessed} total. ${failedCount} gagal.`
      };
    }),
});

