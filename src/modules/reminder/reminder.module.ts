import { PrismaModule } from '@infrastructure/prisma/prisma.module';
import { ScheduleModule } from '@modules/schedule/schedule.module';
import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';

import { ReminderProcessor } from './reminder.processor';
import { ReminderService } from './reminder.service';

@Module({
  imports: [
    PrismaModule,
    ScheduleModule,
    BullModule.registerQueue({
      name: 'reminders',
    }),
  ],
  providers: [ReminderService, ReminderProcessor],
  exports: [ReminderService],
})
export class ReminderModule {}
