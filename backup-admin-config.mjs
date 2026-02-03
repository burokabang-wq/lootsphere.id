import mysql from 'mysql2/promise';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function backupAdminConfig() {
  const DATABASE_URL = process.env.DATABASE_URL;
  
  if (!DATABASE_URL) {
    console.error('❌ DATABASE_URL environment variable is not set!');
    process.exit(1);
  }

  console.log('🔄 Connecting to database...');
  
  let connection;
  try {
    connection = await mysql.createConnection(DATABASE_URL);
    console.log('✅ Connected to database');

    const backup = {
      timestamp: new Date().toISOString(),
      settings: [],
      brands: [],
      banners: [],
      products: [],
      categories: []
    };

    // Backup settings
    console.log('\n📦 Backing up settings...');
    const [settings] = await connection.query('SELECT * FROM settings');
    backup.settings = settings;
    console.log(`✅ Backed up ${settings.length} settings`);

    // Backup brands
    console.log('\n📦 Backing up brands...');
    const [brands] = await connection.query('SELECT * FROM brands ORDER BY id');
    backup.brands = brands;
    console.log(`✅ Backed up ${brands.length} brands`);

    // Backup banners
    console.log('\n📦 Backing up banners...');
    const [banners] = await connection.query('SELECT * FROM banners ORDER BY displayOrder');
    backup.banners = banners;
    console.log(`✅ Backed up ${banners.length} banners`);

    // Backup products (limit to 100 for file size)
    console.log('\n📦 Backing up products (first 100)...');
    const [products] = await connection.query('SELECT * FROM products ORDER BY id LIMIT 100');
    backup.products = products;
    console.log(`✅ Backed up ${products.length} products`);

    // Backup categories
    console.log('\n📦 Backing up categories...');
    const [categories] = await connection.query('SELECT * FROM categories ORDER BY id');
    backup.categories = categories;
    console.log(`✅ Backed up ${categories.length} categories`);

    // Save to file
    const backupDir = path.join(__dirname, 'backups');
    if (!fs.existsSync(backupDir)) {
      fs.mkdirSync(backupDir, { recursive: true });
    }

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupFile = path.join(backupDir, `admin-config-backup-${timestamp}.json`);
    
    fs.writeFileSync(backupFile, JSON.stringify(backup, null, 2));
    console.log(`\n✅ Backup saved to: ${backupFile}`);
    console.log(`📊 Total items backed up: ${settings.length + brands.length + banners.length + products.length + categories.length}`);

  } catch (error) {
    console.error('\n❌ Backup failed:', error.message);
    console.error(error);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
      console.log('\n🔌 Database connection closed');
    }
  }
}

backupAdminConfig();
