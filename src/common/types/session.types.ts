/**
 * Represents the current onboarding or application flow a user is in.
 */
export type SessionState =
  | 'idle'
  | 'onboarding.interface-language'
  | 'onboarding.learning-languages'
  | 'onboarding.test-mode'
  | 'onboarding.schedule-timezone'
  | 'onboarding.schedule-days'
  | 'onboarding.schedule-times'
  | 'onboarding.test-in-progress'
  | 'dialog.active'
  | 'settings.menu'
  | 'settings.languages'
  | 'settings.test'
  | 'settings.schedule';

/**
 * Interface representing the session data stored in Redis.
 */
export type UserSessionData = {
  state: SessionState;
  step?: string;
  payload?: Record<string, unknown>;
};
