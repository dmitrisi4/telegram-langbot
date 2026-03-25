import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

/**
 * Prisma service that manages the database connection lifecycle.
 * Extends PrismaClient to provide access to all Prisma query methods.
 *
 * Uses the Prisma driver adapter pattern (required since Prisma 7).
 * The `DATABASE_URL` is read from the validated environment via ConfigService.
 *
 * @example
 * constructor(private readonly prisma: PrismaService) {}
 * const user = await this.prisma.user.findUnique({ where: { telegram_id: 123n } });
 */
@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  constructor(config: ConfigService) {
    const connectionString = config.getOrThrow<string>('DATABASE_URL');
    const adapter = new PrismaPg({ connectionString });
    super({ adapter });
  }

  /**
   * Establishes the database connection when the module initializes.
   *
   * @returns Promise that resolves when the connection is established
   */
  async onModuleInit(): Promise<void> {
    await this.$connect();
  }

  /**
   * Closes the database connection when the module is destroyed.
   *
   * @returns Promise that resolves when the connection is closed
   */
  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }
}
