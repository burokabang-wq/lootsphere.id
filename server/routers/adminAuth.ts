import { z } from 'zod';
import { publicProcedure, router } from '../_core/trpc';
import { authenticateAdmin, verify2FA, checkRateLimit, verifyAdminSession, deleteAdminSession } from '../services/adminAuth';
import { sendDiscordNotification } from '../integrations/discord';
import * as db from '../db';

export const adminAuthRouter = router({
  login: publicProcedure
    .input(
      z.object({
        username: z.string().min(1),
        password: z.string().min(1),
      })
    )
    .mutation(async ({ input, ctx }) => {
      // Get IP address and user agent
      const ip = ctx.req.headers['x-forwarded-for'] || ctx.req.socket.remoteAddress || 'Unknown';
      const ipAddress = Array.isArray(ip) ? ip[0] : ip;
      const userAgent = ctx.req.headers['user-agent'] || 'Unknown';
      
      // Check rate limit
      const rateLimit = await checkRateLimit(input.username, ipAddress);
      if (!rateLimit.allowed) {
        // Send Discord notification for rate limit exceeded
        try {
          const webhookSetting = await db.getSetting('discord_webhook_admin_login');
          if (webhookSetting?.value) {
            const embed = {
              title: '🚨 Admin Login Rate Limit Exceeded',
              color: 0xff0000, // Red
              fields: [
                {
                  name: '👤 Username',
                  value: input.username,
                  inline: true,
                },
                {
                  name: '🌍 IP Address',
                  value: ipAddress,
                  inline: true,
                },
                {
                  name: '⏰ Lockout Until',
                  value: rateLimit.lockoutUntil!.toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' }),
                  inline: false,
                },
                {
                  name: '📊 Failed Attempts',
                  value: '5+ attempts in 15 minutes',
                  inline: false,
                },
              ],
              footer: {
                text: 'Possible brute force attack detected',
              },
              timestamp: new Date().toISOString(),
            };
            await sendDiscordNotification(webhookSetting.value, { embeds: [embed] });
          }
        } catch (error) {
          console.error('Failed to send Discord notification for rate limit:', error);
        }
        
        const minutesRemaining = Math.ceil((rateLimit.lockoutUntil!.getTime() - Date.now()) / 60000);
        throw new Error(`Too many failed login attempts. Please try again in ${minutesRemaining} minutes.`);
      }
      
      try {
        const result = await authenticateAdmin(input.username, input.password, ipAddress, userAgent);
        return result;
      } catch (error) {
        // Send Discord notification for failed login (only if close to rate limit)
        if (rateLimit.remainingAttempts && rateLimit.remainingAttempts <= 2) {
          try {
            const webhookSetting = await db.getSetting('discord_webhook_admin_login');
            if (webhookSetting?.value) {
              const embed = {
                title: '⚠️ Admin Login Failed',
                color: 0xffa500, // Orange
                fields: [
                  {
                    name: '👤 Username',
                    value: input.username,
                    inline: true,
                  },
                  {
                    name: '🌍 IP Address',
                    value: ipAddress,
                    inline: true,
                  },
                  {
                    name: '⚠️ Remaining Attempts',
                    value: `${rateLimit.remainingAttempts} attempts left`,
                    inline: false,
                  },
                  {
                    name: '🕐 Timestamp',
                    value: new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' }),
                    inline: false,
                  },
                ],
                footer: {
                  text: 'Suspicious login activity',
                },
                timestamp: new Date().toISOString(),
              };
              await sendDiscordNotification(webhookSetting.value, { embeds: [embed] });
            }
          } catch (notifError) {
            console.error('Failed to send Discord notification for failed login:', notifError);
          }
        }
        throw error;
      }
    }),

  verify2FA: publicProcedure
    .input(
      z.object({
        tempSessionId: z.string(),
        token: z.string().length(6),
      })
    )
    .mutation(async ({ input, ctx }) => {
      // Get IP address and user agent
      const ip = ctx.req.headers['x-forwarded-for'] || ctx.req.socket.remoteAddress || 'Unknown';
      const ipStr = Array.isArray(ip) ? ip[0] : ip;
      const userAgent = ctx.req.headers['user-agent'] || 'Unknown';
      
      const result = await verify2FA(input.tempSessionId, input.token, ipStr, userAgent);
      
      // Send Discord notification for successful admin login
      if (result.success) {
        try {
          const webhookSetting = await db.getSetting('discord_webhook_admin_login');
          if (webhookSetting?.value) {
            // Get IP address
            const ip = ctx.req.headers['x-forwarded-for'] || ctx.req.socket.remoteAddress || 'Unknown';
            const ipStr = Array.isArray(ip) ? ip[0] : ip;
            
            // Get user agent for device/browser detection
            const userAgent = ctx.req.headers['user-agent'] || 'Unknown';
            
            // Simple device detection
            let deviceType = 'Desktop';
            if (/mobile/i.test(userAgent)) deviceType = 'Mobile';
            else if (/tablet/i.test(userAgent)) deviceType = 'Tablet';
            
            // Simple browser detection
            let browser = 'Unknown';
            if (/chrome/i.test(userAgent) && !/edg/i.test(userAgent)) browser = 'Chrome';
            else if (/safari/i.test(userAgent) && !/chrome/i.test(userAgent)) browser = 'Safari';
            else if (/firefox/i.test(userAgent)) browser = 'Firefox';
            else if (/edg/i.test(userAgent)) browser = 'Edge';
            
            // Simple OS detection
            let os = 'Unknown';
            if (/windows/i.test(userAgent)) os = 'Windows';
            else if (/mac/i.test(userAgent)) os = 'MacOS';
            else if (/linux/i.test(userAgent)) os = 'Linux';
            else if (/android/i.test(userAgent)) os = 'Android';
            else if (/ios|iphone|ipad/i.test(userAgent)) os = 'iOS';
            
            // Try to get geolocation from IP
            let location = 'Unknown';
            try {
              const geoResponse = await fetch(`http://ip-api.com/json/${ipStr}?fields=status,country,city`);
              if (geoResponse.ok) {
                const geoData = await geoResponse.json();
                if (geoData.status === 'success') {
                  location = `${geoData.city}, ${geoData.country}`;
                }
              }
            } catch (error) {
              console.error('Failed to get geolocation:', error);
            }
            
            const embed = {
              title: '🔐 Admin Login Successful',
              color: 0x00ff00, // Green
              fields: [
                {
                  name: '👤 Username',
                  value: result.username || 'Unknown',
                  inline: true,
                },
                {
                  name: '🌍 IP Address',
                  value: ipStr,
                  inline: true,
                },
                {
                  name: '📍 Location',
                  value: location,
                  inline: true,
                },
                {
                  name: '💻 Device',
                  value: deviceType,
                  inline: true,
                },
                {
                  name: '🌐 Browser',
                  value: browser,
                  inline: true,
                },
                {
                  name: '⚙️ OS',
                  value: os,
                  inline: true,
                },
                {
                  name: '🕐 Timestamp',
                  value: new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' }),
                  inline: false,
                },
              ],
              footer: {
                text: 'Lootsphere ID Admin Panel',
              },
              timestamp: new Date().toISOString(),
            };
            
            await sendDiscordNotification(webhookSetting.value, { embeds: [embed] });
          }
        } catch (error) {
          console.error('Failed to send Discord notification for admin login:', error);
        }
      }
      
      return result;
    }),

  verifySession: publicProcedure
    .input(
      z.object({
        sessionId: z.string(),
      })
    )
    .query(async ({ input }) => {
      const session = await verifyAdminSession(input.sessionId);
      if (!session) {
        return { valid: false };
      }
      return {
        valid: true,
        username: session.username,
        expiresAt: session.expiresAt,
      };
    }),

  logout: publicProcedure
    .input(
      z.object({
        sessionId: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      await deleteAdminSession(input.sessionId);
      return { success: true };
    }),
});
