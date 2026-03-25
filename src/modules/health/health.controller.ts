import { PrismaService } from '@infrastructure/prisma/prisma.service';
import { Controller, Get } from '@nestjs/common';

import type { HealthResponse } from './health.types';

@Controller('health')
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Checks the health of the application and its dependencies.
   *
   * @returns Health status of the API and database
   */
  @Get()
  async getHealth(): Promise<HealthResponse> {
    let dbStatus: 'connected' | 'disconnected' = 'connected';
    try {
      await this.prisma.$queryRaw`SELECT 1`;
    } catch (error) {
      dbStatus = 'disconnected';
    }

    return {
      service: 'langbot-api',
      status: dbStatus === 'connected' ? 'ok' : 'error',
      database: dbStatus,
      timestamp: new Date().toISOString(),
    };
  }
}
