import { defineConfig } from 'prisma/config';

/**
 * Prisma configuration file (Prisma 7+).
 * Connection URL is read from the DATABASE_URL environment variable.
 * Bun loads .env automatically, so no explicit dotenv import is needed.
 */
export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'bun ./prisma/seed.ts',
  },
  datasource: {
    url: process.env['DATABASE_URL'] ?? '',
  },
});
