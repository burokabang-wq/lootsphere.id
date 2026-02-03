import { describe, it, expect } from "vitest";
import { authenticateAdmin } from "./services/adminAuth";

/**
 * Test admin login with new credentials
 * Run with: pnpm test test-admin-login
 */
describe("Test Admin Login", () => {
  it("should verify admin password correctly", async () => {
    const username = "yamta12vip";
    const password = "@Miracle123a";

    console.log("\n=== Testing Admin Login ===");
    console.log("Username:", username);
    console.log("Password:", password);

    const result = await authenticateAdmin(username, password);

    console.log("\nVerification Result:");
    console.log("Success:", result.success);
    console.log("Admin ID:", result.adminId);
    console.log("TOTP Enabled:", result.totpEnabled);
    
    if (result.error) {
      console.log("Error:", result.error);
    }

    expect(result.success).toBe(true);
    expect(result.adminId).toBeDefined();
  });
});
