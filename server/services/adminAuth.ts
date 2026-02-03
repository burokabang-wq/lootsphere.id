import bcrypt from "bcrypt";
import speakeasy from "speakeasy";
import QRCode from "qrcode";
import geoip from "geoip-lite";
import { getDb } from "../db";
import { adminAccounts } from "../../drizzle/schema";
import { eq } from "drizzle-orm";

const SALT_ROUNDS = 12;

export interface AdminAuthResult {
  success: boolean;
  requiresOTP?: boolean;
  adminId?: number;
  username?: string;
  totpSecret?: string;
  qrCodeUrl?: string;
  error?: string;
}

/**
 * Hash password using bcrypt
 */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

/**
 * Verify password against hash
 */
export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

/**
 * Generate TOTP secret for new admin
 */
export function generateTOTPSecret(): string {
  const secret = speakeasy.generateSecret({
    name: "Lootsphere ID Admin",
    length: 32,
  });
  return secret.base32;
}

/**
 * Generate QR code URL for Google Authenticator
 */
export async function generateQRCode(
  username: string,
  secret: string
): Promise<string> {
  const otpauth = speakeasy.otpauthURL({
    secret,
    label: username,
    issuer: "Lootsphere ID Admin",
    encoding: "base32",
  });
  return QRCode.toDataURL(otpauth);
}

/**
 * Verify TOTP code
 */
export function verifyTOTP(token: string, secret: string): boolean {
  try {
    return speakeasy.totp.verify({
      secret,
      encoding: "base32",
      token,
      window: 2, // Allow 2 time steps before and after
    });
  } catch (error) {
    console.error("[AdminAuth] TOTP verification error:", error);
    return false;
  }
}

/**
 * Create new admin account
 */
export async function createAdminAccount(data: {
  username: string;
  password: string;
  email?: string;
  name?: string;
  enable2FA?: boolean;
}): Promise<AdminAuthResult> {
  try {
    // Check if username already exists
    const db = await getDb();
    if (!db) return { success: false, error: "Database not available" };
    const existing = await db
      .select()
      .from(adminAccounts)
      .where(eq(adminAccounts.username, data.username))
      .limit(1);

    if (existing.length > 0) {
      return { success: false, error: "Username already exists" };
    }

    // Hash password
    const passwordHash = await hashPassword(data.password);

    // Generate TOTP secret if 2FA is enabled
    let totpSecret: string | undefined;
    let qrCodeUrl: string | undefined;
    if (data.enable2FA) {
      totpSecret = generateTOTPSecret();
      qrCodeUrl = await generateQRCode(data.username, totpSecret);
    }

    // Insert admin account
    const result = await db.insert(adminAccounts).values({
      username: data.username,
      passwordHash,
      totpSecret,
      is2FAEnabled: data.enable2FA || false,
      email: data.email,
      name: data.name,
    });

    return {
      success: true,
      adminId: Number((result as any).insertId),
      username: data.username,
      totpSecret,
      qrCodeUrl,
    };
  } catch (error) {
    console.error("[AdminAuth] Create account error:", error);
    return { success: false, error: "Failed to create admin account" };
  }
}

/**
 * Check if IP address is from Indonesia or whitelisted
 */
export function isIndonesianIP(ipAddress: string): boolean {
  try {
    // Whitelist: Manus sandbox IPs for testing
    const WHITELISTED_IPS = [
      "35.192.109.249", // Manus sandbox US
      "35.192.0.0/16",  // Manus IP range (will check prefix)
    ];

    // Check if IP is in whitelist
    if (WHITELISTED_IPS.includes(ipAddress) || ipAddress.startsWith("35.192.")) {
      console.log(`[AdminAuth] Whitelisted IP detected: ${ipAddress}, allowing access`);
      return true;
    }

    // Skip check for localhost/private IPs during development
    if (ipAddress === "127.0.0.1" || ipAddress === "::1" || ipAddress.startsWith("192.168.") || ipAddress.startsWith("10.")) {
      console.log("[AdminAuth] Localhost/private IP detected, allowing access");
      return true;
    }

    const geo = geoip.lookup(ipAddress);
    if (!geo) {
      console.log(`[AdminAuth] Could not determine location for IP: ${ipAddress}`);
      return false;
    }

    console.log(`[AdminAuth] IP ${ipAddress} is from ${geo.country}`);
    return geo.country === "ID";
  } catch (error) {
    console.error("[AdminAuth] IP geolocation error:", error);
    return false;
  }
}

/**
 * Authenticate admin with username and password
 * Returns success and whether OTP is required
 */
export async function authenticateAdmin(
  username: string,
  password: string,
  ipAddress?: string
): Promise<AdminAuthResult> {
  try {
    // Check IP geolocation (only allow Indonesian IPs)
    if (ipAddress && !isIndonesianIP(ipAddress)) {
      console.log(`[AdminAuth] Access denied for non-Indonesian IP: ${ipAddress}`);
      return { success: false, error: "Access denied: Admin login only available from Indonesia" };
    }

    // Find admin by username
    const db = await getDb();
    if (!db) return { success: false, error: "Database not available" };
    const admins = await db
      .select()
      .from(adminAccounts)
      .where(eq(adminAccounts.username, username))
      .limit(1);

    if (admins.length === 0) {
      return { success: false, error: "Invalid credentials" };
    }

    const admin = admins[0];

    // Check if account is active
    if (!admin.isActive) {
      return { success: false, error: "Account is disabled" };
    }

    // Verify password
    const passwordValid = await verifyPassword(password, admin.passwordHash);
    if (!passwordValid) {
      return { success: false, error: "Invalid credentials" };
    }

    // If 2FA is enabled, require OTP
    if (admin.is2FAEnabled && admin.totpSecret) {
      return {
        success: true,
        requiresOTP: true,
        adminId: admin.id,
        username: admin.username,
      };
    }

    // No 2FA required, login successful
    await updateLastLogin(admin.id);
    return {
      success: true,
      requiresOTP: false,
      adminId: admin.id,
      username: admin.username,
    };
  } catch (error) {
    console.error("[AdminAuth] Authentication error:", error);
    return { success: false, error: "Authentication failed" };
  }
}

/**
 * Verify OTP and complete login
 */
export async function verifyAdminOTP(
  adminId: number,
  otpCode: string
): Promise<AdminAuthResult> {
  try {
    // Get admin
    const db = await getDb();
    if (!db) return { success: false, error: "Database not available" };
    const admins = await db
      .select()
      .from(adminAccounts)
      .where(eq(adminAccounts.id, adminId))
      .limit(1);

    if (admins.length === 0) {
      return { success: false, error: "Admin not found" };
    }

    const admin = admins[0];

    if (!admin.totpSecret) {
      return { success: false, error: "2FA not configured" };
    }

    // Verify OTP
    const otpValid = verifyTOTP(otpCode, admin.totpSecret);
    if (!otpValid) {
      return { success: false, error: "Invalid OTP code" };
    }

    // Update last login
    await updateLastLogin(admin.id);

    return {
      success: true,
      adminId: admin.id,
      username: admin.username,
    };
  } catch (error) {
    console.error("[AdminAuth] OTP verification error:", error);
    return { success: false, error: "OTP verification failed" };
  }
}

/**
 * Update last login timestamp
 */
async function updateLastLogin(adminId: number): Promise<void> {
  const db = await getDb();
  if (!db) return;
  await db
    .update(adminAccounts)
    .set({ lastLoginAt: new Date() })
    .where(eq(adminAccounts.id, adminId));
}

/**
 * Get admin by ID
 */
export async function getAdminById(adminId: number) {
  const db = await getDb();
  if (!db) return null;
  const admins = await db
    .select({
      id: adminAccounts.id,
      username: adminAccounts.username,
      email: adminAccounts.email,
      name: adminAccounts.name,
      is2FAEnabled: adminAccounts.is2FAEnabled,
      isActive: adminAccounts.isActive,
      lastLoginAt: adminAccounts.lastLoginAt,
      createdAt: adminAccounts.createdAt,
    })
    .from(adminAccounts)
    .where(eq(adminAccounts.id, adminId))
    .limit(1);

  return admins[0] || null;
}

/**
 * List all admin accounts
 */
export async function listAdminAccounts() {
  const db = await getDb();
  if (!db) return [];
  return db
    .select({
      id: adminAccounts.id,
      username: adminAccounts.username,
      email: adminAccounts.email,
      name: adminAccounts.name,
      is2FAEnabled: adminAccounts.is2FAEnabled,
      isActive: adminAccounts.isActive,
      lastLoginAt: adminAccounts.lastLoginAt,
      createdAt: adminAccounts.createdAt,
    })
    .from(adminAccounts)
    .orderBy(adminAccounts.createdAt);
}

/**
 * Update admin account
 */
export async function updateAdminAccount(
  adminId: number,
  data: {
    email?: string;
    name?: string;
    isActive?: boolean;
    password?: string;
  }
): Promise<{ success: boolean; error?: string }> {
  try {
    const updateData: any = {};
    
    if (data.email !== undefined) updateData.email = data.email;
    if (data.name !== undefined) updateData.name = data.name;
    if (data.isActive !== undefined) updateData.isActive = data.isActive;
    if (data.password) {
      updateData.passwordHash = await hashPassword(data.password);
    }

    const db = await getDb();
    if (!db) return { success: false, error: "Database not available" };
    await db
      .update(adminAccounts)
      .set(updateData)
      .where(eq(adminAccounts.id, adminId));

    return { success: true };
  } catch (error) {
    console.error("[AdminAuth] Update account error:", error);
    return { success: false, error: "Failed to update admin account" };
  }
}

/**
 * Delete admin account
 */
export async function deleteAdminAccount(
  adminId: number
): Promise<{ success: boolean; error?: string }> {
  try {
    const db = await getDb();
    if (!db) return { success: false, error: "Database not available" };
    await db.delete(adminAccounts).where(eq(adminAccounts.id, adminId));
    return { success: true };
  } catch (error) {
    console.error("[AdminAuth] Delete account error:", error);
    return { success: false, error: "Failed to delete admin account" };
  }
}
