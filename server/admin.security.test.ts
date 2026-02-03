import { describe, it, expect, vi } from "vitest";
import { appRouter } from "./routers";
import type { Context } from "./_core/context";

describe("Admin Security", () => {
  const createMockContext = (user: Context["user"] | null): Context => ({
    user,
    req: {} as any,
    res: {} as any,
  });

  describe("adminProcedure authorization", () => {
    it("should allow admin users to access admin procedures", async () => {
      const ctx = createMockContext({
        id: 1,
        openId: "admin-123",
        name: "Admin User",
        email: "admin@test.com",
        role: "admin",
        loginMethod: "oauth",
        createdAt: new Date(),
        updatedAt: new Date(),
        lastSignedIn: new Date(),
      });

      const caller = appRouter.createCaller(ctx);

      // Test admin-only procedure
      const settings = await caller.settings.getAll();
      expect(settings).toBeDefined();
      expect(Array.isArray(settings)).toBe(true);
    });

    it("should deny non-admin users from accessing admin procedures", async () => {
      const ctx = createMockContext({
        id: 2,
        openId: "user-456",
        name: "Regular User",
        email: "user@test.com",
        role: "user",
        loginMethod: "oauth",
        createdAt: new Date(),
        updatedAt: new Date(),
        lastSignedIn: new Date(),
      });

      const caller = appRouter.createCaller(ctx);

      // Test admin-only procedure should throw FORBIDDEN
      await expect(caller.settings.getAll()).rejects.toThrow("Admin access required");
    });

    it("should deny unauthenticated users from accessing admin procedures", async () => {
      const ctx = createMockContext(null);

      const caller = appRouter.createCaller(ctx);

      // Test admin-only procedure should throw UNAUTHORIZED
      await expect(caller.settings.getAll()).rejects.toThrow();
    });
  });

  describe("Protected admin routes", () => {
    it("should allow admin to delete products", async () => {
      const ctx = createMockContext({
        id: 1,
        openId: "admin-123",
        name: "Admin User",
        email: "admin@test.com",
        role: "admin",
        loginMethod: "oauth",
        createdAt: new Date(),
        updatedAt: new Date(),
        lastSignedIn: new Date(),
      });

      const caller = appRouter.createCaller(ctx);

      // This should not throw
      const result = await caller.products.delete({ id: 999 });
      expect(result).toEqual({ success: true });
    });

    it("should deny non-admin from deleting products", async () => {
      const ctx = createMockContext({
        id: 2,
        openId: "user-456",
        name: "Regular User",
        email: "user@test.com",
        role: "user",
        loginMethod: "oauth",
        createdAt: new Date(),
        updatedAt: new Date(),
        lastSignedIn: new Date(),
      });

      const caller = appRouter.createCaller(ctx);

      // Should throw FORBIDDEN
      await expect(caller.products.delete({ id: 999 })).rejects.toThrow("Admin access required");
    });

    it("should allow admin to view all orders", async () => {
      const ctx = createMockContext({
        id: 1,
        openId: "admin-123",
        name: "Admin User",
        email: "admin@test.com",
        role: "admin",
        loginMethod: "oauth",
        createdAt: new Date(),
        updatedAt: new Date(),
        lastSignedIn: new Date(),
      });

      const caller = appRouter.createCaller(ctx);

      const orders = await caller.orders.list();
      expect(orders).toBeDefined();
      expect(Array.isArray(orders)).toBe(true);
    });

    it("should deny non-admin from viewing all orders", async () => {
      const ctx = createMockContext({
        id: 2,
        openId: "user-456",
        name: "Regular User",
        email: "user@test.com",
        role: "user",
        loginMethod: "oauth",
        createdAt: new Date(),
        updatedAt: new Date(),
        lastSignedIn: new Date(),
      });

      const caller = appRouter.createCaller(ctx);

      await expect(caller.orders.list()).rejects.toThrow("Admin access required");
    });
  });
});
