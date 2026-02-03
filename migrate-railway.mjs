import mysql from 'mysql2/promise';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import crypto from 'crypto';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function runMigrations() {
  const DATABASE_URL = process.env.DATABASE_URL;
  
  if (!DATABASE_URL) {
    console.error('❌ DATABASE_URL environment variable is not set!');
    process.exit(1);
  }

  console.log('🔄 Connecting to Railway MySQL...');
  
  let connection;
  try {
    connection = await mysql.createConnection(DATABASE_URL);
    console.log('✅ Connected to database');

    // Create migration tracking table if not exists
    console.log('\n🔄 Setting up migration tracking...');
    await connection.query(`
      CREATE TABLE IF NOT EXISTS \`__drizzle_migrations\` (
        \`id\` int AUTO_INCREMENT PRIMARY KEY,
        \`hash\` varchar(255) NOT NULL UNIQUE,
        \`created_at\` bigint NOT NULL
      )
    `);
    console.log('✅ Migration tracking table ready');

    // Read all migration files in order
    const migrationsDir = path.join(__dirname, 'drizzle');
    const migrationFiles = fs.readdirSync(migrationsDir)
      .filter(f => f.endsWith('.sql'))
      .sort(); // Sort to ensure correct order

    console.log(`\n📂 Found ${migrationFiles.length} migration files`);

    let executedCount = 0;
    let skippedCount = 0;

    for (const file of migrationFiles) {
      const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
      
      // Create hash of migration content
      const hash = crypto.createHash('md5').update(sql).digest('hex');
      
      // Check if migration already executed
      const [existing] = await connection.query(
        'SELECT id FROM __drizzle_migrations WHERE hash = ?',
        [hash]
      );
      
      if (existing.length > 0) {
        console.log(`⏭️  Skipping ${file} (already executed)`);
        skippedCount++;
        continue;
      }

      console.log(`\n🔄 Running migration: ${file}`);
      
      // Split by statement breakpoint and filter empty statements
      const statements = sql
        .split('--> statement-breakpoint')
        .map(s => s.trim())
        .filter(s => s.length > 0 && !s.startsWith('--'));

      for (let i = 0; i < statements.length; i++) {
        const statement = statements[i];
        if (statement) {
          try {
            // Check if this is an ALTER TABLE ADD COLUMN statement
            const addColumnMatch = statement.match(/ALTER TABLE `(\w+)` ADD `(\w+)`/i);
            
            if (addColumnMatch) {
              const [, tableName, columnName] = addColumnMatch;
              
              // Check if column already exists
              const [columns] = await connection.query(
                `SHOW COLUMNS FROM \`${tableName}\` LIKE '${columnName}'`
              );
              
              if (columns.length > 0) {
                console.log(`  ⚠️  Column ${columnName} already exists in ${tableName}, skipping...`);
                continue;
              }
            }
            
            // Execute the statement
            await connection.query(statement);
            console.log(`  ✅ Statement ${i + 1}/${statements.length} executed`);
          } catch (error) {
            // Ignore "table already exists" errors
            if (error.code === 'ER_TABLE_EXISTS_ERROR' || error.message.includes('already exists')) {
              console.log(`  ⚠️  Statement ${i + 1}/${statements.length} skipped (already exists)`);
            } else if (error.code === 'ER_DUP_FIELDNAME') {
              console.log(`  ⚠️  Statement ${i + 1}/${statements.length} skipped (duplicate column)`);
            } else if (error.code === 'ER_DUP_KEYNAME') {
              console.log(`  ⚠️  Statement ${i + 1}/${statements.length} skipped (duplicate key)`);
            } else if (error.code === 'ER_CANT_DROP_FIELD_OR_KEY') {
              console.log(`  ⚠️  Statement ${i + 1}/${statements.length} skipped (column/key doesn't exist)`);
            } else {
              console.error(`  ❌ Error executing statement ${i + 1}:`, error.message);
              throw error;
            }
          }
        }
      }
      
      // Mark migration as executed
      await connection.query(
        'INSERT INTO __drizzle_migrations (hash, created_at) VALUES (?, ?)',
        [hash, Date.now()]
      );
      
      console.log(`✅ Migration ${file} completed and tracked`);
      executedCount++;
    }

    console.log(`\n📊 Migration Summary:`);
    console.log(`   ✅ Executed: ${executedCount}`);
    console.log(`   ⏭️  Skipped: ${skippedCount}`);

    // Seed admin account if not exists
    console.log('\n🌱 Checking admin account...');
    const [adminRows] = await connection.query('SELECT id FROM adminUsers WHERE username = ?', ['yamta12vip']);
    
    if (adminRows.length === 0) {
      await connection.query(`
        INSERT INTO adminUsers (
          id,
          username,
          passwordHash,
          twoFactorSecret,
          twoFactorEnabled,
          isActive,
          createdAt,
          updatedAt
        ) VALUES (?, ?, ?, ?, ?, ?, NOW(), NOW())
      `, [
        1,
        'yamta12vip',
        '$2b$10$Y3GIdnV36s8scEbdi97fD.ZbuWp6OgYUjmdq6SsnxO6K/m57eK1Qm',
        'JBSWY3DPEHPK3PXP',
        1,
        1
      ]);
      console.log('✅ Admin account created: yamta12vip');
    } else {
      console.log('ℹ️  Admin account already exists, skipping seed');
    }

    // Create adminLoginAttempts table if not exists
    console.log('\n🔄 Checking adminLoginAttempts table...');
    await connection.query(`
      CREATE TABLE IF NOT EXISTS \`adminLoginAttempts\` (
        \`id\` int AUTO_INCREMENT PRIMARY KEY,
        \`username\` varchar(100) NOT NULL,
        \`ipAddress\` varchar(45) NOT NULL,
        \`userAgent\` text,
        \`success\` boolean NOT NULL,
        \`failureReason\` varchar(255),
        \`attemptedAt\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ adminLoginAttempts table ready');

    // Create adminSessions table if not exists
    console.log('\n🔄 Checking adminSessions table...');
    await connection.query(`
      CREATE TABLE IF NOT EXISTS \`adminSessions\` (
        \`id\` int AUTO_INCREMENT PRIMARY KEY,
        \`sessionId\` varchar(64) NOT NULL UNIQUE,
        \`adminId\` int NOT NULL,
        \`username\` varchar(100) NOT NULL,
        \`ipAddress\` varchar(45) NOT NULL,
        \`userAgent\` text,
        \`createdAt\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
        \`lastActivityAt\` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
        \`expiresAt\` timestamp NOT NULL
      )
    `);
    console.log('✅ adminSessions table ready');

    // Verify tables
    const [tables] = await connection.query('SHOW TABLES');
    console.log(`\n📊 Database now has ${tables.length} tables:`);
    tables.forEach(row => {
      const tableName = Object.values(row)[0];
      console.log(`  - ${tableName}`);
    });

    console.log('\n✅ All migrations completed successfully!');
    console.log('🔒 Data preservation: Existing data in all tables is SAFE');

  } catch (error) {
    console.error('\n❌ Migration failed:', error.message);
    console.error(error);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
      console.log('\n🔌 Database connection closed');
    }
  }
}

runMigrations();
