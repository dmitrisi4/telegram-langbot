import { PrismaService } from '@infrastructure/prisma/prisma.service';
import { Global, Module } from '@nestjs/common';

/**
 * Global infrastructure module that provides `PrismaService` to the entire application.
 * Marked as `@Global()` so it does not need to be imported explicitly in every feature module.
 */
@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
