import { getDb } from './server/db.js';
import { products, brands } from './drizzle/schema.js';
import { eq } from 'drizzle-orm';

async function testBulkFetch() {
  console.log('Testing bulk fetch product images logic...\n');
  
  const db = await getDb();
  if (!db) {
    console.error('Database not available');
    return;
  }
  
  // Get products without logoUrl
  const productsWithoutLogo = await db.select().from(products).where(eq(products.logoUrl, ''));
  console.log(`Found ${productsWithoutLogo.length} products without images\n`);
  
  if (productsWithoutLogo.length === 0) {
    console.log('No products to process. Test complete.');
    return;
  }
  
  // Test first product
  const testProduct = productsWithoutLogo[0];
  console.log(`Testing with product: ${testProduct.name} (ID: ${testProduct.id})`);
  console.log(`Brand ID: ${testProduct.brandId}`);
  
  // Get brand
  const [brand] = await db.select().from(brands).where(eq(brands.id, testProduct.brandId)).limit(1);
  
  if (brand) {
    console.log(`\nBrand found: ${brand.name}`);
    console.log(`Brand logo: ${brand.logoUrl || '(none)'}`);
    
    if (brand.logoUrl) {
      console.log('\n✅ Logic would work: Brand has logo to copy to product');
    } else {
      console.log('\n❌ Logic would fail: Brand has no logo');
    }
  } else {
    console.log('\n❌ Logic would fail: Brand not found');
  }
}

testBulkFetch().catch(console.error);
