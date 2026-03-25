import { Inject, Injectable } from '@nestjs/common';
import { Redis } from 'ioredis';

import type { SessionState, UserSessionData } from '../../common/types/session.types';
import { REDIS_CLIENT } from './session.constants';

/**
 * Service to manage user conversation states and sessions in Redis.
 */
@Injectable()
export class SessionService {
  // 24 hours TTL for a session state
  private readonly TTL_SECONDS = 60 * 60 * 24;

  constructor(@Inject(REDIS_CLIENT) private readonly redis: Redis) {}

  private getKey(userId: number): string {
    return `session:${userId}`;
  }

  /**
   * Gets the current dialogue session for the user.
   *
   * @param userId - Internal user ID
   * @returns The current session data or null if none exists or has expired
   */
  async get(userId: number): Promise<UserSessionData | null> {
    const data = await this.redis.get(this.getKey(userId));
    if (!data) return null;

    try {
      return JSON.parse(data) as UserSessionData;
    } catch (error) {
      return null;
    }
  }

  /**
   * Stores or updates the dialogue session for the user.
   *
   * @param userId - Internal user ID
   * @param state - Current session state (e.g., 'onboarding.test-mode')
   * @param step - Optional substep
   * @param payload - Optional JSON data to carry over
   */
  async set(
    userId: number,
    state: SessionState,
    step?: string,
    payload?: Record<string, unknown>,
  ): Promise<void> {
    const sessionData: UserSessionData = { state };
    if (step !== undefined) sessionData.step = step;
    if (payload !== undefined) sessionData.payload = payload;

    await this.redis.set(this.getKey(userId), JSON.stringify(sessionData), 'EX', this.TTL_SECONDS);
  }

  /**
   * Clears the user's session (moves them to idle essentially).
   *
   * @param userId - Internal user ID
   */
  async clear(userId: number): Promise<void> {
    await this.redis.del(this.getKey(userId));
  }
}
