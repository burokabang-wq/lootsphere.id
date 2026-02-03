import { eq, desc, asc, and, like, sql, getTableColumns, lte, gte } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, users, 
  categories, InsertCategory, Category,
  brands, InsertBrand, Brand,
  products, InsertProduct, Product,
  orders, InsertOrder, Order,
  transactions, InsertTransaction, Transaction,
  settings, InsertSetting, Setting,
  chatMessages, InsertChatMessage, ChatMessage,
  syncLogs, InsertSyncLog, SyncLog,
  banners, InsertBanner, Banner,
  hotPromos, InsertHotPromo, HotPromo,
  testimonials, InsertTestimonial, Testimonial,
  productPromos, InsertProductPromo, ProductPromo
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ============= USER FUNCTIONS =============
export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ============= CATEGORY FUNCTIONS =============
export async function getAllCategories(): Promise<Category[]> {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(categories).where(eq(categories.isActive, true)).orderBy(categories.displayOrder);
}

export async function getCategoryBySlug(slug: string): Promise<Category | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(categories).where(eq(categories.slug, slug)).limit(1);
  return result[0];
}

export async function createCategory(category: InsertCategory): Promise<Category> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(categories).values(category);
  const insertedId = Number(result[0].insertId);
  const inserted = await db.select().from(categories).where(eq(categories.id, insertedId)).limit(1);
  return inserted[0]!;
}

export async function updateCategory(id: number, updates: Partial<InsertCategory>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(categories).set(updates).where(eq(categories.id, id));
}

// ============= BRAND FUNCTIONS =============
export async function getAllBrands(filters?: { categoryId?: number; isFeatured?: boolean }): Promise<Brand[]> {
  const db = await getDb();
  if (!db) return [];
  
  let conditions: any[] = [];
  
  // Temporarily removed isActive filter to show all brands on homepage
  // let conditions = [eq(brands.isActive, true)];
  
  if (filters?.categoryId) {
    conditions.push(eq(brands.categoryId, filters.categoryId));
  }
  
  if (filters?.isFeatured !== undefined) {
    conditions.push(eq(brands.isFeatured, filters.isFeatured));
  }
  
  if (conditions.length === 0) {
    return db.select().from(brands).orderBy(brands.displayOrder, desc(brands.createdAt));
  }
  
  return db.select().from(brands).where(and(...conditions)).orderBy(brands.displayOrder, desc(brands.createdAt));
}

export async function getBrandBySlug(slug: string): Promise<Brand | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(brands).where(eq(brands.slug, slug)).limit(1);
  return result[0];
}

export async function getBrandById(id: number): Promise<Brand | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(brands).where(eq(brands.id, id)).limit(1);
  return result[0];
}

export async function createBrand(brand: InsertBrand): Promise<Brand> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(brands).values(brand);
  const insertedId = Number(result[0].insertId);
  const inserted = await db.select().from(brands).where(eq(brands.id, insertedId)).limit(1);
  return inserted[0]!;
}

export async function updateBrand(id: number, updates: Partial<InsertBrand>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(brands).set(updates).where(eq(brands.id, id));
}

export async function deleteBrand(id: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  // First, delete all products associated with this brand
  await db.delete(products).where(eq(products.brandId, id));
  // Then delete the brand itself
  await db.delete(brands).where(eq(brands.id, id));
}

export async function bulkActivateAllBrands(): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.update(brands).set({ isActive: true });
  return result[0]?.affectedRows || 0;
}

// ============= PRODUCT FUNCTIONS =============
export async function getAllProducts(filters?: { brandId?: number; search?: string }): Promise<Product[]> {
  const db = await getDb();
  if (!db) return [];
  
  let conditions = [eq(products.isActive, true)];
  
  if (filters?.brandId) {
    conditions.push(eq(products.brandId, filters.brandId));
  }
  
  if (filters?.search) {
    conditions.push(like(products.name, `%${filters.search}%`));
  }
  
  return db.select().from(products).where(and(...conditions)).orderBy(asc(products.sellingPrice), desc(products.createdAt));
}

export async function getProductBySlug(slug: string): Promise<(Product & { brand?: Brand & { category?: Category } }) | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db
    .select()
    .from(products)
    .leftJoin(brands, eq(products.brandId, brands.id))
    .leftJoin(categories, eq(brands.categoryId, categories.id))
    .where(eq(products.slug, slug))
    .limit(1);
  
  if (!result[0]) return undefined;
  
  return {
    ...result[0].products,
    brand: result[0].brands ? {
      ...result[0].brands,
      category: result[0].categories || undefined,
    } : undefined,
  } as Product & { brand?: Brand & { category?: Category } };
}

export async function getProductByDigiflazzSku(sku: string): Promise<Product | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(products).where(eq(products.digiflazzSku, sku)).limit(1);
  return result[0];
}

export async function getProductById(id: number): Promise<Product | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(products).where(eq(products.id, id)).limit(1);
  return result[0];
}

export async function createProduct(product: InsertProduct): Promise<Product> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(products).values(product);
  const insertedId = Number(result[0].insertId);
  const inserted = await db.select().from(products).where(eq(products.id, insertedId)).limit(1);
  return inserted[0]!;
}

export async function updateProduct(id: number, updates: Partial<InsertProduct>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(products).set(updates).where(eq(products.id, id));
}

export async function deleteProduct(id: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(products).where(eq(products.id, id));
}

export async function deleteAllProducts(): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(products);
}

export async function upsertProductBySku(sku: string, productData: InsertProduct): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.insert(products).values(productData).onDuplicateKeyUpdate({
    set: {
      name: productData.name,
      basePrice: productData.basePrice,
      sellingPrice: productData.sellingPrice,
      digiflazzProductName: productData.digiflazzProductName,
      digiflazzCategory: productData.digiflazzCategory,
      digiflazzType: productData.digiflazzType,
      updatedAt: new Date(),
    }
  });
}

// ============= ORDER FUNCTIONS =============
export async function createOrder(order: InsertOrder): Promise<Order> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(orders).values(order);
  const insertedId = Number(result[0].insertId);
  const inserted = await db.select().from(orders).where(eq(orders.id, insertedId)).limit(1);
  return inserted[0]!;
}

export async function getOrderByNumber(orderNumber: string): Promise<Order | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(orders).where(eq(orders.orderNumber, orderNumber)).limit(1);
  return result[0];
}

export async function getOrderById(id: number): Promise<Order | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
  return result[0];
}

export async function updateOrder(id: number, updates: Partial<InsertOrder>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(orders).set(updates).where(eq(orders.id, id));
}

export async function getAllOrders(limit = 100): Promise<Order[]> {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(orders).orderBy(desc(orders.createdAt)).limit(limit);
}

export async function getRecentCompletedOrders(limit = 10): Promise<any[]> {
  const db = await getDb();
  if (!db) return [];
  
  const result = await db.select({
    ...getTableColumns(orders),
    brandName: brands.name
  })
  .from(orders)
  .leftJoin(products, eq(orders.productId, products.id))
  .leftJoin(brands, eq(products.brandId, brands.id))
  .where(eq(orders.status, 'completed'))
  .orderBy(desc(orders.createdAt))
  .limit(limit);
  
  return result as (Order & { brandName?: string })[];
}

export async function getOrderStats(): Promise<{ totalOrders: number; totalSales: string; completedOrders: number }> {
  const db = await getDb();
  if (!db) return { totalOrders: 0, totalSales: "0", completedOrders: 0 };
  
  const stats = await db.select({
    totalOrders: sql<number>`COUNT(*)`,
    totalSales: sql<string>`COALESCE(SUM(${orders.totalAmount}), 0)`,
    completedOrders: sql<number>`SUM(CASE WHEN ${orders.status} = 'completed' THEN 1 ELSE 0 END)`,
  }).from(orders);
  
  return stats[0] || { totalOrders: 0, totalSales: "0", completedOrders: 0 };
}

export async function deleteOrder(id: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(orders).where(eq(orders.id, id));
}

export async function deleteAllOrders(): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(orders);
}

// ============= TRANSACTION FUNCTIONS =============
export async function createTransaction(transaction: InsertTransaction): Promise<Transaction> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(transactions).values(transaction);
  const insertedId = Number(result[0].insertId);
  const inserted = await db.select().from(transactions).where(eq(transactions.id, insertedId)).limit(1);
  return inserted[0]!;
}

export async function getTransactionByNumber(transactionNumber: string): Promise<Transaction | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(transactions).where(eq(transactions.transactionNumber, transactionNumber)).limit(1);
  return result[0];
}

export async function getTransactionsByOrderId(orderId: number): Promise<Transaction[]> {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(transactions).where(eq(transactions.orderId, orderId));
}

export async function updateTransaction(id: number, updates: Partial<InsertTransaction>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(transactions).set(updates).where(eq(transactions.id, id));
}

// ============= SETTINGS FUNCTIONS =============
export async function getSetting(key: string): Promise<Setting | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(settings).where(eq(settings.key, key)).limit(1);
  return result[0];
}

export async function getPublicSettings(): Promise<Setting[]> {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(settings).where(eq(settings.isPublic, true));
}

export async function getAllSettings(): Promise<Setting[]> {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(settings).orderBy(settings.category, settings.key);
}

export async function upsertSetting(key: string, value: string, description?: string, category?: string, isPublic = false): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.insert(settings).values({
    key,
    value,
    description,
    category,
    isPublic,
  }).onDuplicateKeyUpdate({
    set: {
      value,
      description,
      category,
      isPublic,
      updatedAt: new Date(),
    }
  });
}

// ============= CHAT FUNCTIONS =============
export async function createChatMessage(message: InsertChatMessage): Promise<ChatMessage> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(chatMessages).values(message);
  const insertedId = Number(result[0].insertId);
  const inserted = await db.select().from(chatMessages).where(eq(chatMessages.id, insertedId)).limit(1);
  return inserted[0]!;
}

export async function getChatMessagesBySession(sessionId: string, limit = 50): Promise<ChatMessage[]> {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(chatMessages).where(eq(chatMessages.sessionId, sessionId)).orderBy(chatMessages.createdAt).limit(limit);
}

export async function markChatMessagesAsRead(sessionId: string): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(chatMessages).set({ isRead: true }).where(and(eq(chatMessages.sessionId, sessionId), eq(chatMessages.isRead, false)));
}

// ============= SYNC LOG FUNCTIONS =============
export async function createSyncLog(log: InsertSyncLog): Promise<SyncLog> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(syncLogs).values(log);
  const insertedId = Number(result[0].insertId);
  const inserted = await db.select().from(syncLogs).where(eq(syncLogs.id, insertedId)).limit(1);
  return inserted[0]!;
}

export async function getRecentSyncLogs(limit = 10): Promise<SyncLog[]> {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(syncLogs).orderBy(desc(syncLogs.createdAt)).limit(limit);
}

export async function updateSyncLog(id: number, updates: Partial<InsertSyncLog>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(syncLogs).set(updates).where(eq(syncLogs.id, id));
}

// ============= BANNER FUNCTIONS =============
export async function getAllBanners(): Promise<Banner[]> {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(banners).orderBy(banners.displayOrder);
}

export async function getActiveBanners(): Promise<Banner[]> {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(banners).where(eq(banners.isActive, true)).orderBy(banners.displayOrder);
}

export async function getBannerById(id: number): Promise<Banner | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(banners).where(eq(banners.id, id)).limit(1);
  return result[0];
}

export async function createBanner(banner: InsertBanner): Promise<Banner> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(banners).values(banner);
  const insertedId = Number(result[0].insertId);
  const inserted = await db.select().from(banners).where(eq(banners.id, insertedId)).limit(1);
  return inserted[0]!;
}

export async function updateBanner(id: number, updates: Partial<InsertBanner>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(banners).set(updates).where(eq(banners.id, id));
}

export async function deleteBanner(id: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(banners).where(eq(banners.id, id));
}

// ==================== Hot Promos ====================

export async function getAllHotPromos(): Promise<(HotPromo & { product: Product & { brandSlug: string }; brand: Brand })[]> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const results = await db
    .select({
      hotPromo: hotPromos,
      product: products,
      brand: brands,
    })
    .from(hotPromos)
    .innerJoin(products, eq(hotPromos.productId, products.id))
    .innerJoin(brands, eq(products.brandId, brands.id))
    .where(eq(hotPromos.isActive, true))
    .orderBy(desc(hotPromos.displayOrder), desc(hotPromos.createdAt));
  
  return results.map(r => ({
    ...r.hotPromo,
    product: {
      ...r.product,
      brandSlug: r.brand.slug,
    },
    brand: r.brand,
  }));
}

export async function getHotPromosByBrand(brandId: number): Promise<(HotPromo & { product: Product })[]> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const results = await db
    .select({
      hotPromo: hotPromos,
      product: products,
    })
    .from(hotPromos)
    .innerJoin(products, eq(hotPromos.productId, products.id))
    .where(and(eq(products.brandId, brandId), eq(hotPromos.isActive, true)))
    .orderBy(desc(hotPromos.displayOrder));
  
  return results.map(r => ({
    ...r.hotPromo,
    product: r.product,
  }));
}

export async function getHotPromoById(id: number): Promise<HotPromo | undefined> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const results = await db.select().from(hotPromos).where(eq(hotPromos.id, id)).limit(1);
  return results[0];
}

export async function createHotPromo(data: InsertHotPromo): Promise<HotPromo> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(hotPromos).values(data);
  
  // MySQL returns insertId in result[0].insertId for mysql2 driver
  const insertId = (result as any)[0]?.insertId || (result as any).insertId;
  if (!insertId) {
    throw new Error("Failed to get insertId from database");
  }
  
  const newPromo = await getHotPromoById(Number(insertId));
  if (!newPromo) throw new Error("Failed to create hot promo");
  return newPromo;
}

export async function updateHotPromo(id: number, data: Partial<InsertHotPromo>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(hotPromos).set(data).where(eq(hotPromos.id, id));
}

export async function deleteHotPromo(id: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(hotPromos).where(eq(hotPromos.id, id));
}

// ============= TESTIMONIAL FUNCTIONS =============
export async function getAllTestimonials(): Promise<Testimonial[]> {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(testimonials).where(eq(testimonials.isActive, true)).orderBy(desc(testimonials.createdAt));
}

export async function getTestimonialById(id: number): Promise<Testimonial | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(testimonials).where(eq(testimonials.id, id));
  return result[0];
}

export async function createTestimonial(data: InsertTestimonial): Promise<Testimonial> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(testimonials).values(data);
  const insertId = result[0].insertId;
  if (!insertId) {
    throw new Error("Failed to get insertId from database");
  }
  
  const newTestimonial = await getTestimonialById(Number(insertId));
  if (!newTestimonial) throw new Error("Failed to create testimonial");
  return newTestimonial;
}

export async function updateTestimonial(id: number, data: Partial<InsertTestimonial>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(testimonials).set(data).where(eq(testimonials.id, id));
}

export async function deleteTestimonial(id: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(testimonials).where(eq(testimonials.id, id));
}


// ============= PRODUCT PROMO FUNCTIONS =============
export async function getAllProductPromos(): Promise<ProductPromo[]> {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(productPromos).orderBy(desc(productPromos.createdAt));
}

export async function getActiveProductPromos(): Promise<ProductPromo[]> {
  const db = await getDb();
  if (!db) return [];
  const now = new Date();
  return await db.select().from(productPromos)
    .where(
      and(
        eq(productPromos.isActive, true),
        lte(productPromos.startDate, now),
        gte(productPromos.endDate, now)
      )
    );
}

export async function getProductPromoById(id: number): Promise<ProductPromo | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(productPromos).where(eq(productPromos.id, id)).limit(1);
  return result[0];
}

export async function getPromosByProductId(productId: number): Promise<ProductPromo[]> {
  const db = await getDb();
  if (!db) return [];
  const now = new Date();
  return await db.select().from(productPromos)
    .where(
      and(
        eq(productPromos.productId, productId),
        eq(productPromos.isActive, true),
        lte(productPromos.startDate, now),
        gte(productPromos.endDate, now)
      )
    )
    .orderBy(desc(productPromos.discountPercentage));
}

export async function createProductPromo(data: InsertProductPromo): Promise<ProductPromo> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(productPromos).values(data);
  const insertId = result[0].insertId;
  
  const newPromo = await getProductPromoById(Number(insertId));
  if (!newPromo) throw new Error("Failed to create product promo");
  return newPromo;
}

export async function updateProductPromo(id: number, data: Partial<InsertProductPromo>): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(productPromos).set(data).where(eq(productPromos.id, id));
}

export async function deleteProductPromo(id: number): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(productPromos).where(eq(productPromos.id, id));
}
