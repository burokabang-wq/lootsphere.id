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

  // Bulk fetch product images from external sources
  bulkFetchProductImages: protectedProcedure
    .mutation(async () => {
      const db = await getDb();
      if (!db) throw new Error('Database not available');
      
      // Get all products without logoUrl
      const productsWithoutLogo = await db.select().from(products).where(eq(products.logoUrl, ''));
      
      let successCount = 0;
      let failedCount = 0;
      
      for (const product of productsWithoutLogo) {
        try {
          // Get brand logo for this product
          const [brand] = await db.select().from(brands).where(eq(brands.id, product.brandId)).limit(1);
          
          if (brand && brand.logoUrl) {
            // Use brand logo as product image
            await db.update(products)
              .set({ logoUrl: brand.logoUrl })
              .where(eq(products.id, product.id));
            
            successCount++;
          } else {
            // No brand logo available
            failedCount++;
          }
          
          // Add small delay to avoid overwhelming database
          await new Promise(resolve => setTimeout(resolve, 100));
        } catch (error) {
          console.error(`Failed to fetch image for product ${product.id}:`, error);
          failedCount++;
        }
      }
      
      return {
        success: successCount,
        failed: failedCount,
        total: productsWithoutLogo.length,
        message: `Fetched ${successCount} product images, ${failedCount} failed`
      };
    }),
});

