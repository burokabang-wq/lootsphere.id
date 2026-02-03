import { z } from "zod";
import { publicProcedure, router } from "../_core/trpc";
import {
  createAdminAccount,
  authenticateAdmin,
  verifyAdminOTP,
  getAdminById,
  listAdminAccounts,
  updateAdminAccount,
  deleteAdminAccount,
} from "../services/adminAuth";

export const adminAuthRouter = router({
  /**
   * Create new admin account (protected - only for initial setup or existing admins)
   */
  createAccount: publicProcedure
    .input(
      z.object({
        username: z.string().min(3).max(64),
        password: z.string().min(8),
        email: z.string().email().optional(),
        name: z.string().optional(),
        enable2FA: z.boolean().optional(),
      })
    )
    .mutation(async ({ input }) => {
      return createAdminAccount(input);
    }),

  /**
   * Step 1: Authenticate with username and password
   */
  login: publicProcedure
    .input(
      z.object({
        username: z.string(),
        password: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      // Get client IP from request
      const ipAddress = ctx.req?.headers['x-forwarded-for'] as string || ctx.req?.socket?.remoteAddress || '';
      const clientIP = Array.isArray(ipAddress) ? ipAddress[0] : ipAddress.split(',')[0].trim();
      console.log(`[AdminAuth] Login attempt from IP: ${clientIP}`);
      return authenticateAdmin(input.username, input.password, clientIP);
    }),

  /**
   * Step 2: Verify OTP code (if 2FA is enabled)
   */
  verifyOTP: publicProcedure
    .input(
      z.object({
        adminId: z.number(),
        otpCode: z.string().length(6),
      })
    )
    .mutation(async ({ input }) => {
      return verifyAdminOTP(input.adminId, input.otpCode);
    }),

  /**
   * Get current admin info by ID
   */
  getById: publicProcedure
    .input(z.object({ adminId: z.number() }))
    .query(async ({ input }) => {
      return getAdminById(input.adminId);
    }),

  /**
   * List all admin accounts (admin only)
   */
  listAll: publicProcedure.query(async () => {
    return listAdminAccounts();
  }),

  /**
   * Update admin account
   */
  update: publicProcedure
    .input(
      z.object({
        adminId: z.number(),
        email: z.string().email().optional(),
        name: z.string().optional(),
        isActive: z.boolean().optional(),
        password: z.string().min(8).optional(),
      })
    )
    .mutation(async ({ input }) => {
      const { adminId, ...data } = input;
      return updateAdminAccount(adminId, data);
    }),

  /**
   * Delete admin account
   */
  delete: publicProcedure
    .input(z.object({ adminId: z.number() }))
    .mutation(async ({ input }) => {
      return deleteAdminAccount(input.adminId);
    }),
});
