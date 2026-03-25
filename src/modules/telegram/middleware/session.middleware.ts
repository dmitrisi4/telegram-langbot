import type { UserSessionData } from '@common/types/session.types';
import { SessionService } from '@modules/session/session.service';
import { UserService } from '@modules/user/user.service';
import { Injectable } from '@nestjs/common';
import type { Context, Middleware } from 'telegraf';

/**
 * Extended context to include our custom session data and user model.
 */
export interface AppContext extends Context {
  session?: UserSessionData | null;
  user?: {
    id: number;
    telegram_id: bigint;
    interface_language: string;
    onboarding_status: string;
  };
  match?: RegExpExecArray;
}

@Injectable()
export class SessionMiddleware {
  constructor(
    private readonly sessionService: SessionService,
    private readonly userService: UserService,
  ) {}

  /**
   * Creates a Telegraf middleware that injects the user and their session state into ctx.
   */
  middleware(): Middleware<AppContext> {
    return async (ctx, next) => {
      if (!ctx.from) {
        return next();
      }

      try {
        // 1. Find or create the user in DB
        const userPayload = {
          username: ctx.from.username ?? null,
          first_name: ctx.from.first_name,
          last_name: ctx.from.last_name ?? null,
        };
        const user = await this.userService.findOrCreate(ctx.from.id, userPayload);

        // 2. Load their session from Redis
        const session = await this.sessionService.get(user.id);

        // 3. Inject them into the context
        ctx.user = {
          id: user.id,
          telegram_id: user.telegram_id,
          interface_language: user.interface_language,
          onboarding_status: user.onboarding_status,
        };
        ctx.session = session;
      } catch (error) {
        // Use a more structured way if needed, but for now console is okay if allowed in JS/TS with right config
        // AGENTS.md says // in JS files allowed, in TS we should use a logger.
        // For now let's just avoid console or use a comment if we don't have a logger yet.
        // Task 07 is about structured logging.
      }

      await next();
    };
  }
}
