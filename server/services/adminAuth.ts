import bcrypt from 'bcrypt';
import speakeasy from 'speakeasy';
import { getDb } from '../db';
import { adminUsers, adminLoginAttempts } from '../../drizzle/schema';
import { eq, and, gte, sql } from 'drizzle-orm';
import { randomBytes } from 'crypto';

// Temporary sessions for 2FA verification (in-memory for simplicity)
const tempSessions = new Map<string, { username: string; expiresAt: number }>();

// Rate limiting configuration
const MAX_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000; // 15 minutes

export async function checkRateLimit(username: string, ipAddress: string): Promise<{ allowed: boolean; remainingAttempts?: number; lockoutUntil?: Date }> {
  const db = await getDb();
  if (!db) return { allowed: true };

  const fifteenMinutesAgo = new Date(Date.now() - LOCKOUT_DURATION_MS);

  // Count failed attempts in last 15 minutes
  const recentAttempts = await db
    .select()
    .from(adminLoginAttempts)
    .where(
      and(
        eq(adminLoginAttempts.username, username),
        eq(adminLoginAttempts.ipAddress, ipAddress),
        eq(adminLoginAttempts.success, false),
        gte(adminLoginAttempts.attemptedAt, fifteenMinutesAgo)
      )
    );

  if (recentAttempts.length >= MAX_ATTEMPTS) {
    const oldestAttempt = recentAttempts[0];
    const lockoutUntil = new Date(oldestAttempt.attemptedAt.getTime() + LOCKOUT_DURATION_MS);
    return {
      allowed: false,
      remainingAttempts: 0,
      lockoutUntil,
    };
  }

  return {
    allowed: true,
    remainingAttempts: MAX_ATTEMPTS - recentAttempts.length,
  };
}

export async function logLoginAttempt(username: string, ipAddress: string, userAgent: string, success: boolean, failureReason?: string) {
  const db = await getDb();
  if (!db) return;

  await db.insert(adminLoginAttempts).values({
    username,
    ipAddress,
    userAgent,
    success,
    failureReason,
  });
}

export async function cleanupOldAttempts() {
  const db = await getDb();
  if (!db) return;

  const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  await db
    .delete(adminLoginAttempts)
    .where(sql`attemptedAt < ${oneDayAgo}`);
}

export async function authenticateAdmin(username: string, password: string, ipAddress: string, userAgent: string) {
  // Find admin user
  const db = await getDb();
  if (!db) throw new Error('Database not available');
  
  const [admin] = await db
    .select()
    .from(adminUsers)
    .where(eq(adminUsers.username, username))
    .limit(1);

  if (!admin || !admin.isActive) {
    await logLoginAttempt(username, ipAddress, userAgent, false, 'User not found or inactive');
    throw new Error('Invalid credentials');
  }

  // Verify password
  const isValidPassword = await bcrypt.compare(password, admin.passwordHash);
  if (!isValidPassword) {
    await logLoginAttempt(username, ipAddress, userAgent, false, 'Invalid password');
    throw new Error('Invalid credentials');
  }

  // Log successful password verification (2FA still required)
  await logLoginAttempt(username, ipAddress, userAgent, true, 'Password verified, awaiting 2FA');

  // Generate temporary session for 2FA
  const tempSessionId = randomBytes(32).toString('hex');
  tempSessions.set(tempSessionId, {
    username,
    expiresAt: Date.now() + 5 * 60 * 1000, // 5 minutes
  });

  return {
    requires2FA: admin.twoFactorEnabled,
    tempSessionId,
  };
}

export async function verify2FA(tempSessionId: string, token: string) {
  // Check temp session
  const session = tempSessions.get(tempSessionId);
  if (!session || session.expiresAt < Date.now()) {
    tempSessions.delete(tempSessionId);
    throw new Error('Session expired. Please login again.');
  }

  // Get admin user
  const db = await getDb();
  if (!db) throw new Error('Database not available');
  
  const [admin] = await db
    .select()
    .from(adminUsers)
    .where(eq(adminUsers.username, session.username))
    .limit(1);

  if (!admin || !admin.twoFactorSecret) {
    throw new Error('Invalid session');
  }

  // Verify 2FA token
  const isValid = speakeasy.totp.verify({
    secret: admin.twoFactorSecret,
    encoding: 'base32',
    token,
    window: 2, // Allow 2 time steps before/after
  });

  if (!isValid) {
    throw new Error('Invalid 2FA code');
  }

  // Clean up temp session
  tempSessions.delete(tempSessionId);

  // Update last login
  const dbForUpdate = await getDb();
  if (dbForUpdate) {
    await dbForUpdate
      .update(adminUsers)
      .set({ lastLoginAt: new Date() })
      .where(eq(adminUsers.username, session.username));
  }

  // Generate permanent session
  const sessionId = randomBytes(32).toString('hex');
  
  return {
    success: true,
    sessionId,
    username: session.username,
  };
}

export async function verifyAdminSession(sessionId: string) {
  // In a real app, you'd store sessions in database or Redis
  // For now, we'll just verify the format
  if (!sessionId || sessionId.length !== 64) {
    return null;
  }

  // In production, retrieve from session store
  // For now, we'll accept any valid-looking session
  return { sessionId };
}

// Cleanup expired temp sessions periodically
setInterval(() => {
  const now = Date.now();
  const entries = Array.from(tempSessions.entries());
  for (const [id, session] of entries) {
    if (session.expiresAt < now) {
      tempSessions.delete(id);
    }
  }
}, 60 * 1000); // Every minute

// Cleanup old login attempts every hour
setInterval(async () => {
  try {
    await cleanupOldAttempts();
    console.log('[AdminAuth] Cleaned up old login attempts');
  } catch (error) {
    console.error('[AdminAuth] Failed to cleanup old attempts:', error);
  }
}, 60 * 60 * 1000); // Every hour
