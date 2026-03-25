import { PrismaService } from '@infrastructure/prisma/prisma.service';
import { ScheduleService } from '@modules/schedule/schedule.service';
import { InjectQueue } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import { Queue } from 'bullmq';

@Injectable()
export class ReminderService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly scheduleService: ScheduleService,
    @InjectQueue('reminders') private readonly reminderQueue: Queue,
  ) {}

  /**
   * Schedules the next reminder for a user.
   * If a job already exists for this user, it should be replaced or left alone if it's correct.
   * For simplicity, we just add a new job with a unique ID based on userId and timestamp.
   *
   * @param userId - Our internal user ID
   */
  async scheduleNext(userId: number): Promise<void> {
    const schedule = await this.scheduleService.getByUserId(userId);
    if (!schedule || !schedule.is_enabled) return;

    const upcoming = await this.scheduleService.getUpcomingSlots(userId, 1);
    if (upcoming.length === 0) {
      return;
    }

    const nextSlot = upcoming[0];
    if (!nextSlot) return;

    const delay = nextSlot.getTime() - Date.now();
    if (delay < 0) return;

    // Add job to BullMQ
    await this.reminderQueue.add(
      'send-reminder',
      { userId },
      {
        jobId: `reminder:${userId}:${nextSlot.getTime()}`,
        delay,
        removeOnComplete: true,
      },
    );

    // Delete old pending reminders for this user
    await this.prisma.reminderJob.deleteMany({
      where: {
        user_id: userId,
        status: 'pending',
      },
    });

    // Record the scheduled job in DB
    await this.prisma.reminderJob.create({
      data: {
        user_id: userId,
        schedule_id: schedule.id,
        planned_for: nextSlot,
        status: 'pending',
      },
    });
  }

  /**
   * Processes the reminder job - sends message etc.
   */
  async processReminder(userId: number): Promise<void> {
    // Log sending - update the latest pending job
    const latestJob = await this.prisma.reminderJob.findFirst({
      where: { user_id: userId, status: 'pending' },
      orderBy: { planned_for: 'asc' },
    });

    if (latestJob) {
      await this.prisma.reminderJob.update({
        where: { id: latestJob.id },
        data: {
          status: 'sent',
          sent_at: new Date(),
        },
      });
    }
  }
}
