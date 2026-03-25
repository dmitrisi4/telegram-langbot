import { PrismaModule } from '@infrastructure/prisma/prisma.module';
import { Module } from '@nestjs/common';

import { PlacementTestService } from './placement_test.service';
import { TestQueueService } from './test-queue.service';

@Module({
  imports: [PrismaModule],
  providers: [PlacementTestService, TestQueueService],
  exports: [PlacementTestService, TestQueueService],
})
export class PlacementTestModule {}
