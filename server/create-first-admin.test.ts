import { describe, it, expect } from "vitest";
import { createAdminAccount } from "./services/adminAuth";

/**
 * This test creates the first admin account with 2FA enabled.
 * Run with: pnpm test create-first-admin
 * 
 * IMPORTANT: Save the QR code URL and TOTP secret to set up Google Authenticator!
 */
describe("Create First Admin Account", () => {
  it("should create admin account with 2FA", async () => {
    const result = await createAdminAccount({
      username: "admin",
      password: "adminpass123",
      email: "admin@lootsphere.id",
      name: "Admin Lootsphere",
      enable2FA: true,
    });

    console.log("\n=== Admin Account Created ===");
    console.log("Success:", result.success);
    console.log("Admin ID:", result.adminId);
    console.log("Username:", result.username);
    
    if (result.totpSecret) {
      console.log("\n📱 GOOGLE AUTHENTICATOR SETUP:");
      console.log("Secret:", result.totpSecret);
      console.log("\nQR Code URL (open in browser):");
      console.log(result.qrCodeUrl);
      console.log("\n⚠️  SAVE THIS SECRET IN A SECURE PLACE!\n");
    }

    if (result.error) {
      console.log("Error:", result.error);
    }

    expect(result.success).toBe(true);
    expect(result.adminId).toBeDefined();
    expect(result.totpSecret).toBeDefined();
    expect(result.qrCodeUrl).toBeDefined();
  });
});
