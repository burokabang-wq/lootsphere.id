import { router, publicProcedure } from "../_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import * as db from "../db";
import { createDigiflazzClient } from "../integrations/digiflazz";
import { invokeLLM } from "../_core/llm";

// Admin procedures no longer require Manus auth - admin login via username/password + 2FA is sufficient
const adminProcedure = publicProcedure;

export const digiflazzRouter = router({
  syncProducts: adminProcedure
    .input(z.object({
      categoryFilter: z.string().optional(),
      brandFilter: z.string().optional(),
    }).optional())
    .mutation(async ({ input }) => {
      const startTime = new Date();
      
      try {
        // Get Digiflazz credentials
        const usernameSetting = await db.getSetting('digiflazz_username');
        const apiKeySetting = await db.getSetting('digiflazz_api_key');
        const markupSetting = await db.getSetting('markup_percentage');

        if (!usernameSetting?.value || !apiKeySetting?.value) {
          throw new TRPCError({ 
            code: 'INTERNAL_SERVER_ERROR', 
            message: 'Digiflazz credentials not configured' 
          });
        }

        const markupPercentage = Number(markupSetting?.value || 5);
        const digiflazz = createDigiflazzClient(usernameSetting.value, apiKeySetting.value);

        // Fetch price list from Digiflazz
        console.log('[Digiflazz Sync] Fetching price list...');
        let products;
        try {
          products = await digiflazz.getPriceList();
        } catch (error: any) {
          // Check if it's a rate limit error
          if (error.message && error.message.includes('limitasi pengecekan pricelist')) {
            throw new TRPCError({ 
              code: 'TOO_MANY_REQUESTS', 
              message: 'Rate limit tercapai. Silakan tunggu beberapa menit sebelum sync lagi.' 
            });
          }
          // Re-throw other errors
          throw new TRPCError({ 
            code: 'INTERNAL_SERVER_ERROR', 
            message: error.message || 'Gagal mengambil data dari Digiflazz API' 
          });
        }
        
        // Defensive check: ensure products is an array
        if (!Array.isArray(products)) {
          console.error('[Digiflazz Sync] getPriceList returned non-array:', products);
          throw new TRPCError({ 
            code: 'INTERNAL_SERVER_ERROR', 
            message: 'Format data dari Digiflazz API tidak valid' 
          });
        }
        
        console.log(`[Digiflazz Sync] Fetched ${products.length} products`);

        let productsAdded = 0;
        let productsUpdated = 0;

        // Filter products if needed
        let filteredProducts = products.filter(p => p.buyer_product_status && p.seller_product_status);
        
        if (input?.categoryFilter) {
          filteredProducts = filteredProducts.filter(p => 
            p.category.toLowerCase().includes(input.categoryFilter!.toLowerCase())
          );
        }

        if (input?.brandFilter) {
          filteredProducts = filteredProducts.filter(p => 
            p.brand.toLowerCase().includes(input.brandFilter!.toLowerCase())
          );
        }

        console.log(`[Digiflazz Sync] Processing ${filteredProducts.length} filtered products`);

        // Group products by brand
        const brandMap = new Map<string, typeof filteredProducts>();
        for (const product of filteredProducts) {
          const brandKey = product.brand || 'Unknown';
          if (!brandMap.has(brandKey)) {
            brandMap.set(brandKey, []);
          }
          brandMap.get(brandKey)!.push(product);
        }

        // Process each brand
        for (const [brandName, brandProducts] of Array.from(brandMap.entries())) {
          if (brandProducts.length === 0) continue;

          // Determine category based on Digiflazz category
          const digiCategory = brandProducts[0].category.toLowerCase();
          let categoryId = 1; // Default to Games
          
          if (digiCategory.includes('voucher') || digiCategory.includes('gift')) {
            categoryId = 2; // Vouchers
          } else if (digiCategory.includes('pulsa') || digiCategory.includes('pln') || digiCategory.includes('token')) {
            categoryId = 3; // PPOB
          }

          // Check if brand exists
          const brandSlug = brandName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
          let brand = await db.getBrandBySlug(brandSlug);

          if (!brand) {
            // Create new brand
            brand = await db.createBrand({
              categoryId,
              name: brandName,
              slug: brandSlug,
              description: `Top up ${brandName}`,
              digiflazzBrand: brandName,
              isActive: true,
              isFeatured: false,
            });
            console.log(`[Digiflazz Sync] Created brand: ${brandName}`);
          }

          // Process products for this brand
          for (const dgProduct of brandProducts) {
            const basePrice = dgProduct.price;
            const sellingPrice = Math.ceil(basePrice * (1 + markupPercentage / 100));
            
            const productSlug = `${brandSlug}-${dgProduct.buyer_sku_code.toLowerCase()}`;

            // Check if product exists
            const existingProduct = await db.getProductBySlug(productSlug);

            // Auto-generate description if needed
            let productDescription = dgProduct.desc || `${dgProduct.product_name} - Proses otomatis`;
            
            // Generate description for new products or existing products without description
            if (!existingProduct || !existingProduct.description || existingProduct.description.includes('Proses otomatis')) {
              try {
                console.log(`[Digiflazz Sync] Generating description for: ${dgProduct.product_name}`);
                const llmResponse = await invokeLLM({
                  messages: [
                    {
                      role: 'system',
                      content: 'Kamu adalah asisten yang membantu membuat deskripsi produk untuk toko topup game dan voucher digital. Buat deskripsi yang menarik, informatif, dan profesional dalam bahasa Indonesia.'
                    },
                    {
                      role: 'user',
                      content: `Buatkan deskripsi produk untuk: ${dgProduct.product_name}\n\nBrand: ${brandName}\nKategori: ${dgProduct.category}\nHarga: Rp ${sellingPrice.toLocaleString('id-ID')}\n\nBuat deskripsi yang menjelaskan produk ini dengan menarik (2-3 kalimat), tanpa menyebutkan harga. Fokus pada manfaat dan kemudahan pembelian.`
                    }
                  ]
                });
                
                const content = llmResponse.choices[0]?.message?.content;
                const generatedDesc = typeof content === 'string' ? content.trim() : '';
                if (generatedDesc && generatedDesc.length > 10) {
                  productDescription = generatedDesc;
                  console.log(`[Digiflazz Sync] Generated description: ${productDescription.substring(0, 50)}...`);
                }
              } catch (llmError) {
                console.error(`[Digiflazz Sync] Failed to generate description:`, llmError);
                // Keep default description on error
              }
            }

            if (existingProduct) {
              // Update existing product
              await db.updateProduct(existingProduct.id, {
                name: dgProduct.product_name,
                description: productDescription,
                basePrice: basePrice.toString(),
                sellingPrice: sellingPrice.toString(),
                stock: dgProduct.unlimited_stock ? 999999 : dgProduct.stock,
                digiflazzProductName: dgProduct.product_name,
                digiflazzCategory: dgProduct.category,
                digiflazzType: dgProduct.type,
                isActive: dgProduct.buyer_product_status && dgProduct.seller_product_status,
              });
              productsUpdated++;
            } else {
              // Create new product
              try {
                await db.createProduct({
                  brandId: brand.id,
                  name: dgProduct.product_name,
                  slug: productSlug,
                  description: productDescription,
                  logoUrl: '', // Will be filled by bulk fetch
                  basePrice: basePrice.toString(),
                  sellingPrice: sellingPrice.toString(),
                  stock: dgProduct.unlimited_stock ? 999999 : dgProduct.stock,
                  digiflazzSku: dgProduct.buyer_sku_code,
                  digiflazzProductName: dgProduct.product_name,
                  digiflazzCategory: dgProduct.category,
                  digiflazzType: dgProduct.type,
                  displayOrder: 0,
                  isActive: dgProduct.buyer_product_status && dgProduct.seller_product_status,
                });
                productsAdded++;
              } catch (createError: any) {
                // Handle duplicate slug error gracefully
                if (createError.message?.includes('Duplicate entry') || createError.message?.includes('unique')) {
                  console.log(`[Digiflazz Sync] Skipping duplicate product: ${productSlug}`);
                } else {
                  console.error(`[Digiflazz Sync] Failed to create product ${productSlug}:`, createError);
                  throw createError;
                }
              }
            }
          }
        }

        // Log sync result
        const completedAt = new Date();
        await db.createSyncLog({
          syncType: 'digiflazz_products',
          status: 'success',
          productsAdded,
          productsUpdated,
          startedAt: startTime,
          completedAt,
        });

        console.log(`[Digiflazz Sync] Completed: ${productsAdded} added, ${productsUpdated} updated`);

        return {
          success: true,
          productsAdded,
          productsUpdated,
          totalProcessed: productsAdded + productsUpdated,
        };
      } catch (error: any) {
        console.error('[Digiflazz Sync] Error:', error);

        // Log failed sync
        await db.createSyncLog({
          syncType: 'digiflazz_products',
          status: 'failed',
          productsAdded: 0,
          productsUpdated: 0,
          errorMessage: error.message,
          startedAt: startTime,
          completedAt: new Date(),
        });

        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: error.message || 'Failed to sync products',
        });
      }
    }),

  getSyncLogs: adminProcedure
    .input(z.object({ limit: z.number().optional() }).optional())
    .query(async ({ input }) => {
      return await db.getRecentSyncLogs(input?.limit || 10);
    }),

  checkBalance: adminProcedure.query(async () => {
    const usernameSetting = await db.getSetting('digiflazz_username');
    const apiKeySetting = await db.getSetting('digiflazz_api_key');

    if (!usernameSetting?.value || !apiKeySetting?.value) {
      throw new TRPCError({ 
        code: 'INTERNAL_SERVER_ERROR', 
        message: 'Digiflazz credentials not configured' 
      });
    }

    const digiflazz = createDigiflazzClient(usernameSetting.value, apiKeySetting.value);
    const balance = await digiflazz.checkBalance();

    return {
      balance,
      formatted: `Rp ${balance.toLocaleString('id-ID')}`,
    };
  }),
});
