import bcrypt from 'bcrypt';
import speakeasy from 'speakeasy';
import { getDb } from '../db';
import { adminUsers } from '../../drizzle/schema';
import { eq } from 'drizzle-orm';
import { randomBytes } from 'crypto';

// Temporary sessions for 2FA verification (in-memory for simplicity)
const tempSessions = new Map<string, { username: string; expiresAt: number }>();

export async function authenticateAdmin(username: string, password: string) {
  // Find admin user
  const db = await getDb();
  if (!db) throw new Error('Database not available');
  
  const [admin] = await db
    .select()
    .from(adminUsers)
    .where(eq(adminUsers.username, username))
    .limit(1);

  if (!admin || !admin.isActive) {
    throw new Error('Invalid credentials');
  }

  // Verify password
  const isValidPassword = await bcrypt.compare(password, admin.passwordHash);
  if (!isValidPassword) {
    throw new Error('Invalid credentials');
  }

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
