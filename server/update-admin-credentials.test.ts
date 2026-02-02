import { describe, it, expect } from "vitest";
import bcrypt from "bcrypt";
import speakeasy from "speakeasy";
import { getDb } from "./db";
import { adminAccounts } from "../drizzle/schema";
import { eq } from "drizzle-orm";

/**
 * Update admin credentials to new username and password
 * Run with: pnpm test update-admin-credentials
 */
describe("Update Admin Credentials", () => {
  it("should update admin username and password with new 2FA", async () => {
    const newUsername = "yamta12vip";
    const newPassword = "@Miracle123a";
    
    // Generate new TOTP secret
    const secret = speakeasy.generateSecret({
      name: `Lootsphere ID (${newUsername})`,
      issuer: "Lootsphere ID",
    });

    // Hash password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update admin account
    const db = await getDb();
    if (!db) throw new Error("Database connection failed");

    await db
      .update(adminAccounts)
      .set({
        username: newUsername,
        password: hashedPassword,
        totpSecret: secret.base32,
        updatedAt: new Date(),
      })
      .where(eq(adminAccounts.username, "admin"));

    console.log("\n=== Admin Credentials Updated ===");
    console.log("New Username:", newUsername);
    console.log("New Password:", newPassword);
    console.log("\n📱 GOOGLE AUTHENTICATOR SETUP:");
    console.log("Secret:", secret.base32);
    console.log("\nQR Code URL (open in browser or scan):");
    console.log(secret.otpauth_url);
    console.log("\n⚠️  SAVE THIS SECRET IN A SECURE PLACE!\n");

    expect(secret.base32).toBeDefined();
    expect(secret.otpauth_url).toBeDefined();
  });
});
