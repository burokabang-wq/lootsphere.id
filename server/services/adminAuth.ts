import bcrypt from 'bcrypt';
import speakeasy from 'speakeasy';
import { getDb } from '../db';
import { adminUsers, adminLoginAttempts, adminSessions } from '../../drizzle/schema';
import { eq, and, gte, sql, lt } from 'drizzle-orm';
import { randomBytes } from 'crypto';
import * as dbModule from '../db';

// Temporary sessions for 2FA verification (in-memory for simplicity)
const tempSessions = new Map<string, { username: string; expiresAt: number }>();

// Rate limiting configuration
const MAX_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000; // 15 minutes

// Session configuration
const DEFAULT_SESSION_TIMEOUT_HOURS = 24;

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

export async function verify2FA(tempSessionId: string, token: string, ipAddress?: string, userAgent?: string) {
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

  // Get session timeout from settings (default 24 hours)
  const timeoutSetting = await dbModule.getSetting('admin_session_timeout_hours');
  const timeoutHours = timeoutSetting?.value ? parseInt(timeoutSetting.value) : DEFAULT_SESSION_TIMEOUT_HOURS;
  
  // Create permanent session in database
  const sessionId = randomBytes(32).toString('hex');
  const now = new Date();
  const expiresAt = new Date(now.getTime() + timeoutHours * 60 * 60 * 1000);
  
  // Get IP and user agent from context (will be passed from router)
  const dbForSession = await getDb();
  if (dbForSession) {
    await dbForSession.insert(adminSessions).values({
      sessionId,
      adminId: admin.id,
      username: admin.username,
      ipAddress: ipAddress || 'Unknown',
      userAgent: userAgent || 'Unknown',
      createdAt: now,
      lastActivityAt: now,
      expiresAt,
    });
    
    // Update last login
    await dbForSession
      .update(adminUsers)
      .set({ lastLoginAt: now })
      .where(eq(adminUsers.username, session.username));
  }
  
  return {
    success: true,
    sessionId,
    username: session.username,
    expiresAt,
  };
}

export async function verifyAdminSession(sessionId: string) {
  if (!sessionId || sessionId.length !== 64) {
    return null;
  }

  const db = await getDb();
  if (!db) return null;

  // Get session from database
  const [session] = await db
    .select()
    .from(adminSessions)
    .where(eq(adminSessions.sessionId, sessionId))
    .limit(1);

  if (!session) {
    return null;
  }

  // Check if session expired
  if (new Date() > session.expiresAt) {
    // Delete expired session
    await db.delete(adminSessions).where(eq(adminSessions.sessionId, sessionId));
    return null;
  }

  // Update last activity
  await db
    .update(adminSessions)
    .set({ lastActivityAt: new Date() })
    .where(eq(adminSessions.sessionId, sessionId));

  return {
    sessionId: session.sessionId,
    username: session.username,
    adminId: session.adminId,
    expiresAt: session.expiresAt,
  };
}

export async function deleteAdminSession(sessionId: string) {
  const db = await getDb();
  if (!db) return;

  await db.delete(adminSessions).where(eq(adminSessions.sessionId, sessionId));
}

export async function cleanupExpiredSessions() {
  const db = await getDb();
  if (!db) return;

  const now = new Date();
  await db.delete(adminSessions).where(lt(adminSessions.expiresAt, now));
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

// Cleanup expired sessions every hour
setInterval(async () => {
  try {
    await cleanupExpiredSessions();
    console.log('[AdminAuth] Cleaned up expired sessions');
  } catch (error) {
    console.error('[AdminAuth] Failed to cleanup expired sessions:', error);
  }
}, 60 * 60 * 1000); // Every hour
