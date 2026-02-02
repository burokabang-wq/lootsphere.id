#!/usr/bin/env node
/**
 * Script to create the first admin account
 * Usage: node scripts/create-admin.mjs
 */

import { createAdminAccount } from "../server/services/adminAuth.js";
import readline from "readline";

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function question(prompt) {
  return new Promise((resolve) => {
    rl.question(prompt, resolve);
  });
}

async function main() {
  console.log("\n=== Create Lootsphere ID Admin Account ===\n");

  const username = await question("Username: ");
  const password = await question("Password (min 8 characters): ");
  const email = await question("Email (optional): ");
  const name = await question("Full Name (optional): ");
  const enable2FA = (await question("Enable 2FA? (y/n): ")).toLowerCase() === "y";

  if (!username || !password || password.length < 8) {
    console.error("\n❌ Username and password (min 8 chars) are required!");
    rl.close();
    process.exit(1);
  }

  console.log("\n⏳ Creating admin account...\n");

  const result = await createAdminAccount({
    username,
    password,
    email: email || undefined,
    name: name || undefined,
    enable2FA,
  });

  if (result.success) {
    console.log("✅ Admin account created successfully!\n");
    console.log(`Admin ID: ${result.adminId}`);
    console.log(`Username: ${result.username}`);

    if (result.totpSecret && result.qrCodeUrl) {
      console.log("\n📱 Google Authenticator Setup:");
      console.log("1. Open Google Authenticator app on your phone");
      console.log("2. Scan this QR code:");
      console.log(`\n${result.qrCodeUrl}\n`);
      console.log("3. Or manually enter this secret:");
      console.log(`   ${result.totpSecret}`);
      console.log("\n⚠️  IMPORTANT: Save this secret in a secure place!");
      console.log("   You will need it to log in.\n");
    }

    console.log("🎉 You can now login at /admin/login\n");
  } else {
    console.error(`\n❌ Failed to create admin account: ${result.error}\n`);
    process.exit(1);
  }

  rl.close();
}

main().catch((error) => {
  console.error("\n❌ Error:", error);
  rl.close();
  process.exit(1);
});
