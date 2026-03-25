import { PrismaService } from '@infrastructure/prisma/prisma.service';
import { Injectable } from '@nestjs/common';
import { type StudySchedule } from '@prisma/client';
import { DateTime } from 'luxon';

@Injectable()
export class ScheduleService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Creates or updates the study schedule for a user.
   *
   * @param userId - Our internal user ID
   * @param timezone - User's preferred timezone (e.g., 'Europe/Kyiv')
   * @param daysOfWeek - Array of days (0=Sunday, 1=Monday, ..., 6=Saturday)
   * @param timesOfDay - Array of time strings in 'HH:mm' format
   * @returns The created/updated schedule
   */
  async createOrUpdate(
    userId: number,
    timezone: string,
    daysOfWeek: number[],
    timesOfDay: string[],
  ): Promise<StudySchedule> {
    return this.prisma.studySchedule.upsert({
      where: { user_id: userId },
      update: {
        timezone,
        days_of_week: daysOfWeek,
        times_of_day: timesOfDay,
        is_enabled: true,
      },
      create: {
        user_id: userId,
        timezone,
        days_of_week: daysOfWeek,
        times_of_day: timesOfDay,
        is_enabled: true,
      },
    });
  }

  /**
   * Gets the user's schedule.
   */
  async getByUserId(userId: number): Promise<StudySchedule | null> {
    return this.prisma.studySchedule.findUnique({
      where: { user_id: userId },
    });
  }

  /**
   * Calculates the next reminder dates based on the schedule.
   * Returns dates in UTC.
   *
   * @param userId - Our internal user ID
   * @param limit - How many upcoming slots to return
   * @returns Array of UTC Dates
   */
  async getUpcomingSlots(userId: number, limit: number = 5): Promise<Date[]> {
    const schedule = await this.getByUserId(userId);
    if (!schedule || !schedule.is_enabled) return [];

    const slots: Date[] = [];
    const current = DateTime.now().setZone(schedule.timezone);

    // Search for the next [limit] slots
    // We iterate through days and times
    // Note: This is a simplified version. A more robust one would loop through
    // days correctly handling week wraps.

    for (let i = 0; i < 14 && slots.length < limit; i++) {
      const dayCheck = current.plus({ days: i });
      const dayOfWeek = dayCheck.weekday % 7; // Luxon 1-7 (Mon-Sun), Prisma 0-6 (Sun-Sat)?
      // Wait, let's standardize: Prisma int[] for days. 0=Sun, 1=Mon...

      if (schedule.days_of_week.includes(dayOfWeek)) {
        for (const timeStr of schedule.times_of_day) {
          const [hour, minute] = timeStr.split(':').map(Number);
          if (hour === undefined || minute === undefined) continue;

          const slot = dayCheck.set({ hour, minute, second: 0, millisecond: 0 });

          // Only add if it's in the future
          if (slot > DateTime.now().setZone(schedule.timezone)) {
            slots.push(slot.toJSDate());
          }
        }
      }
    }

    return slots.sort((a, b) => a.getTime() - b.getTime()).slice(0, limit);
  }
}
