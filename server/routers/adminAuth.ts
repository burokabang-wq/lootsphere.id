import { z } from 'zod';
import { publicProcedure, router } from '../_core/trpc';
import { authenticateAdmin, verify2FA } from '../services/adminAuth';

export const adminAuthRouter = router({
  login: publicProcedure
    .input(
      z.object({
        username: z.string().min(1),
        password: z.string().min(1),
      })
    )
    .mutation(async ({ input }) => {
      const result = await authenticateAdmin(input.username, input.password);
      return result;
    }),

  verify2FA: publicProcedure
    .input(
      z.object({
        tempSessionId: z.string(),
        token: z.string().length(6),
      })
    )
    .mutation(async ({ input }) => {
      const result = await verify2FA(input.tempSessionId, input.token);
      return result;
    }),
});
