import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

const connection = await mysql.createConnection(process.env.DATABASE_URL);
const db = drizzle(connection);

console.log("🌱 Starting database seed...");

// Seed Categories
console.log("Creating categories...");
await db.execute(`
  INSERT INTO categories (name, slug, description, displayOrder, isActive) VALUES
  ('Games', 'games', 'Top up game favorit kamu', 1, true),
  ('Vouchers', 'vouchers', 'Gift card dan voucher digital', 2, true),
  ('PPOB', 'ppob', 'Pulsa, token listrik, dan tagihan', 3, true)
  ON DUPLICATE KEY UPDATE name=name
`);

// Seed Brands
console.log("Creating brands...");
await db.execute(`
  INSERT INTO brands (categoryId, name, slug, description, logoUrl, isFeatured, displayOrder, isActive) VALUES
  (1, 'Mobile Legends', 'mobile-legends', 'Top up diamond Mobile Legends murah dan cepat', 'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=400', true, 1, true),
  (1, 'Free Fire', 'free-fire', 'Top up diamond Free Fire instant', 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=400', true, 2, true),
  (1, 'PUBG Mobile', 'pubg-mobile', 'Top up UC PUBG Mobile', 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=400', true, 3, true),
  (1, 'Genshin Impact', 'genshin-impact', 'Top up Genesis Crystal Genshin Impact', 'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=400', true, 4, true),
  (1, 'Valorant', 'valorant', 'Top up VP Valorant', 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=400', false, 5, true),
  (2, 'Steam Wallet', 'steam-wallet', 'Steam Wallet Code berbagai nominal', 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=400', true, 1, true),
  (2, 'Google Play', 'google-play', 'Google Play Gift Card', 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=400', true, 2, true),
  (3, 'Pulsa', 'pulsa', 'Pulsa semua operator', 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=400', false, 1, true)
  ON DUPLICATE KEY UPDATE name=name
`);

// Seed Products for Mobile Legends
console.log("Creating products...");
await db.execute(`
  INSERT INTO products (brandId, name, slug, description, basePrice, sellingPrice, stock, displayOrder, isActive) VALUES
  (1, '50 Diamond', 'ml-50-diamond', '50 Diamond Mobile Legends', '12000', '13000', 999999, 1, true),
  (1, '100 Diamond', 'ml-100-diamond', '100 Diamond Mobile Legends', '24000', '25000', 999999, 2, true),
  (1, '250 Diamond', 'ml-250-diamond', '250 Diamond Mobile Legends', '59000', '61000', 999999, 3, true),
  (1, '500 Diamond', 'ml-500-diamond', '500 Diamond Mobile Legends', '118000', '121000', 999999, 4, true),
  (1, '1000 Diamond', 'ml-1000-diamond', '1000 Diamond Mobile Legends', '235000', '240000', 999999, 5, true),
  (2, '50 Diamond', 'ff-50-diamond', '50 Diamond Free Fire', '7000', '8000', 999999, 1, true),
  (2, '100 Diamond', 'ff-100-diamond', '100 Diamond Free Fire', '14000', '15000', 999999, 2, true),
  (2, '500 Diamond', 'ff-500-diamond', '500 Diamond Free Fire', '69000', '72000', 999999, 3, true),
  (3, '60 UC', 'pubg-60-uc', '60 UC PUBG Mobile', '15000', '16000', 999999, 1, true),
  (3, '325 UC', 'pubg-325-uc', '325 UC PUBG Mobile', '79000', '82000', 999999, 2, true),
  (4, '60 Genesis Crystal', 'gi-60-gc', '60 Genesis Crystal Genshin Impact', '15000', '16000', 999999, 1, true),
  (4, '330 Genesis Crystal', 'gi-330-gc', '330 Genesis Crystal Genshin Impact', '79000', '82000', 999999, 2, true),
  (6, 'Steam Wallet 60K', 'steam-60k', 'Steam Wallet Code 60.000', '60000', '62000', 999999, 1, true),
  (6, 'Steam Wallet 120K', 'steam-120k', 'Steam Wallet Code 120.000', '120000', '123000', 999999, 2, true),
  (7, 'Google Play 50K', 'gplay-50k', 'Google Play Gift Card 50.000', '50000', '52000', 999999, 1, true),
  (7, 'Google Play 100K', 'gplay-100k', 'Google Play Gift Card 100.000', '100000', '103000', 999999, 2, true)
  ON DUPLICATE KEY UPDATE name=name
`);

// Seed Settings
console.log("Creating settings...");
await db.execute(`
  INSERT INTO settings (\`key\`, value, description, category, isPublic) VALUES
  ('store_name', 'Lootsphere ID', 'Nama toko', 'general', true),
  ('store_description', 'Top Up All Games - Murah, Cepat, dan Aman', 'Deskripsi toko', 'general', true),
  ('digiflazz_username', 'yegiyugZ9B0W', 'Digiflazz username', 'api', false),
  ('digiflazz_api_key', 'a73314ec-a785-5326-9b8e-c380ea27f051', 'Digiflazz production API key', 'api', false),
  ('tokopay_merchant_id', 'M240921UISTD364', 'Tokopay merchant ID', 'api', false),
  ('tokopay_secret_key', 'c9f017a2d7588b097441a01dbdcd540a5bf60a250ef0f5c7759140a918ff1781', 'Tokopay secret key', 'api', false),
  ('markup_percentage', '5', 'Markup percentage for products', 'pricing', false),
  ('whatsapp_number', '628123456789', 'WhatsApp customer service', 'contact', true)
  ON DUPLICATE KEY UPDATE value=VALUES(value)
`);

console.log("✅ Database seeded successfully!");
await connection.end();
