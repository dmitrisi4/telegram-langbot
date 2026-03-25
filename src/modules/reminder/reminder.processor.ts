import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';

import { ReminderService } from './reminder.service';

@Processor('reminders')
export class ReminderProcessor extends WorkerHost {
  private readonly logger = new Logger(ReminderProcessor.name);

  constructor(private readonly reminderService: ReminderService) {
    super();
  }

  /**
   * Processes the study reminder job.
   */
  async process(job: Job<{ userId: number }>): Promise<void> {
    const { userId } = job.data;
    this.logger.log(`Processing reminder for user: ${userId}`);

    try {
      await this.reminderService.processReminder(userId);

      // Here we would call TelegramService to send the actual message.
      // Since we don't have it yet, we just log it.
      this.logger.log(`Successfully "sent" reminder to ${userId}`);

      // Schedule the next one automatically
      await this.reminderService.scheduleNext(userId);
    } catch (error) {
      this.logger.error(`Failed to process reminder for ${userId}`, error);
      throw error;
    }
  }
}
