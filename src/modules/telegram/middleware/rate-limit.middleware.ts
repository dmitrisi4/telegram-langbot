import { Injectable } from '@nestjs/common';
import { Redis } from 'ioredis';
import { type Context } from 'telegraf';

@Injectable()
export class RateLimitMiddleware {
  private readonly redis: Redis;
  private readonly LIMIT = 10; // messages
  private readonly WINDOW = 60; // seconds

  constructor() {
    // Use default connection for now, in a real app would inject ConfigService
    this.redis = new Redis({
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT || '6379', 10),
    });
  }

  /**
   * Telegraf middleware to rate limit users.
   *
   * @returns Telegraf middleware function
   */
  middleware() {
    return async (ctx: Context, next: () => Promise<void>): Promise<void> => {
      if (!ctx.from) return next();

      const key = `rate_limit:${ctx.from.id}`;
      const current = await this.redis.incr(key);

      if (current === 1) {
        await this.redis.expire(key, this.WINDOW);
      }

      if (current > this.LIMIT) {
        await ctx.reply('⚠️ Please slow down. Too many messages.');
        return;
      }

      return next();
    };
  }
}
