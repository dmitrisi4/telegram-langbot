import { registerAs } from '@nestjs/config';

/**
 * Typed application configuration factory.
 * Access via `ConfigService.get<AppConfig>('app')`.
 *
 * @returns Strongly-typed config object derived from validated env vars
 */
export const appConfig = registerAs('app', () => ({
  port: parseInt(process.env['PORT'] ?? '3000', 10),
  nodeEnv: process.env['NODE_ENV'] ?? 'development',
  telegramBotToken: process.env['TELEGRAM_BOT_TOKEN'] ?? '',
  databaseUrl: process.env['DATABASE_URL'] ?? '',
  redis: {
    host: process.env['REDIS_HOST'] ?? 'localhost',
    port: parseInt(process.env['REDIS_PORT'] ?? '6379', 10),
  },
  defaultTimezone: process.env['DEFAULT_TIMEZONE'] ?? 'UTC',
}));

export type AppConfig = ReturnType<typeof appConfig>;
