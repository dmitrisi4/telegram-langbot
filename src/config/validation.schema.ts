import * as Joi from 'joi';

/**
 * Joi validation schema for environment variables.
 * The application will refuse to start if any required variable is missing
 * or has an invalid value, providing a clear error message immediately.
 */
export const validationSchema = Joi.object({
  PORT: Joi.number().integer().min(1).max(65535).default(3000),
  NODE_ENV: Joi.string().valid('development', 'production', 'test').default('development'),
  TELEGRAM_BOT_TOKEN: Joi.string().required(),
  DATABASE_URL: Joi.string().uri().required(),
  REDIS_HOST: Joi.string().hostname().default('localhost'),
  REDIS_PORT: Joi.number().integer().min(1).max(65535).default(6379),
  DEFAULT_TIMEZONE: Joi.string().default('UTC'),
});
