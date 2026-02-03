import bcrypt from 'bcrypt';
import speakeasy from 'speakeasy';
import QRCode from 'qrcode';
import mysql from 'mysql2/promise';

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error('DATABASE_URL environment variable is required');
  process.exit(1);
}

async function setupAdmin() {
  // Admin credentials
  const username = 'yamta12vip';
  const password = '@Miracle123a';
  
  // Generate 2FA secret
  const secret = speakeasy.generateSecret({
    name: `Lootsphere ID (${username})`,
    issuer: 'Lootsphere ID'
  });
  
  console.log('🔐 Generating admin user...');
  console.log('Username:', username);
  console.log('Password:', password);
  console.log('\n📱 2FA Secret:', secret.base32);
  console.log('📱 2FA URL:', secret.otpauth_url);
  
  // Generate QR code
  const qrCodePath = '/home/ubuntu/lootsphere_id/admin-2fa-qr.png';
  await QRCode.toFile(qrCodePath, secret.otpauth_url);
  console.log('\n✅ QR Code saved to:', qrCodePath);
  
  // Hash password
  const passwordHash = await bcrypt.hash(password, 10);
  
  // Connect to database
  const connection = await mysql.createConnection(DATABASE_URL);
  
  // Insert admin user
  try {
    await connection.execute(
      `INSERT INTO adminUsers (username, passwordHash, twoFactorSecret, twoFactorEnabled, isActive) 
       VALUES (?, ?, ?, true, true)`,
      [username, passwordHash, secret.base32]
    );
    
    console.log('\n✅ Admin user created successfully!');
    console.log('\n📋 Summary:');
    console.log('- Username: yamta12vip');
    console.log('- Password: @Miracle123a');
    console.log('- 2FA Enabled: Yes');
    console.log('- QR Code: admin-2fa-qr.png');
    console.log('\n🔒 Scan the QR code with Google Authenticator app');
    
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      console.log('\n⚠️  Admin user already exists. Updating...');
      // Update existing user
      await connection.execute(
        'UPDATE adminUsers SET passwordHash = ?, twoFactorSecret = ?, twoFactorEnabled = true WHERE username = ?',
        [passwordHash, secret.base32, username]
      );
      console.log('✅ Admin user updated successfully!');
    } else {
      console.error('❌ Error creating admin user:', error);
      throw error;
    }
  } finally {
    await connection.end();
  }
}

setupAdmin().catch(console.error);
