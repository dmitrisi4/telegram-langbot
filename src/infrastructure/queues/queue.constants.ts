/**
 * BullMQ queue name constants used across the application.
 * Centralizing queue names here prevents typo-based bugs
 * and makes refactoring easier.
 *
 * @example
 * BullModule.registerQueue({ name: QUEUES.REMINDERS })
 */
export const QUEUES = {
  REMINDERS: 'reminders',
} as const;

export type QueueName = (typeof QUEUES)[keyof typeof QUEUES];
