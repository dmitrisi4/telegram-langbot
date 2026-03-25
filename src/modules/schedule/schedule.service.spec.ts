import { PrismaService } from '@infrastructure/prisma/prisma.service';
import { Test, type TestingModule } from '@nestjs/testing';
import { DateTime } from 'luxon';

import { ScheduleService } from './schedule.service';

describe('ScheduleService', () => {
  let service: ScheduleService;
  let prisma: PrismaService;

  const mockPrisma = {
    studySchedule: {
      upsert: jest.fn(),
      findUnique: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ScheduleService, { provide: PrismaService, useValue: mockPrisma }],
    }).compile();

    service = module.get<ScheduleService>(ScheduleService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getUpcomingSlots', () => {
    it('should return empty array if no schedule exists', async () => {
      mockPrisma.studySchedule.findUnique.mockResolvedValue(null);
      const result = await service.getUpcomingSlots(1);
      expect(result).toEqual([]);
    });

    it('should return empty array if schedule is disabled', async () => {
      mockPrisma.studySchedule.findUnique.mockResolvedValue({ is_enabled: false });
      const result = await service.getUpcomingSlots(1);
      expect(result).toEqual([]);
    });

    it('should calculate correct upcoming slots for a simple schedule', async () => {
      // Mocking current time to a fixed value: Monday 2026-03-23 10:00:00 UTC
      const now = DateTime.fromISO('2026-03-23T10:00:00Z');
      jest.useFakeTimers().setSystemTime(now.toJSDate());

      const mockSchedule = {
        timezone: 'UTC',
        days_of_week: [1, 3], // Mon, Wed
        times_of_day: ['09:00', '11:00'],
        is_enabled: true,
      };

      mockPrisma.studySchedule.findUnique.mockResolvedValue(mockSchedule);

      const result = await service.getUpcomingSlots(1, 4);

      // Expected slots:
      // 1. Mon 11:00 (since 09:00 is past)
      // 2. Wed 09:00
      // 3. Wed 11:00
      // 4. next Mon 09:00

      expect(result).toHaveLength(4);
      expect(result[0]).toEqual(DateTime.fromISO('2026-03-23T11:00:00Z').toJSDate());
      expect(result[1]).toEqual(DateTime.fromISO('2026-03-25T09:00:00Z').toJSDate());
      expect(result[2]).toEqual(DateTime.fromISO('2026-03-25T11:00:00Z').toJSDate());
      expect(result[3]).toEqual(DateTime.fromISO('2026-03-30T09:00:00Z').toJSDate());

      jest.useRealTimers();
    });

    it('should handle different timezones correctly', async () => {
      // Monday 2026-03-23 05:00:00 UTC is 08:00:00 UTC+3
      const now = DateTime.fromISO('2026-03-23T05:00:00Z');
      jest.useFakeTimers().setSystemTime(now.toJSDate());

      const mockSchedule = {
        timezone: 'Europe/Kyiv', // UTC+3/UTC+2 depending on DST
        days_of_week: [1], // Mon
        times_of_day: ['09:00'],
        is_enabled: true,
      };

      mockPrisma.studySchedule.findUnique.mockResolvedValue(mockSchedule);

      const result = await service.getUpcomingSlots(1, 1);

      // 09:00 in Kyiv is 06:00 UTC (in March it's UTC+2? Wait, Kyiv is UTC+2, but DST starts last Sunday of March).
      // March 23 2026 is Monday. DST in Ukraine starts March 29 2026.
      // So it's +2. 09:00 is 07:00 UTC.
      // 'now' is 05:00 UTC, which is 07:00 Kyiv. 09:00 Kyiv is future.

      expect(result).toHaveLength(1);
      const expectedKyiv = DateTime.fromFormat('2026-03-23 09:00', 'yyyy-MM-dd HH:mm', {
        zone: 'Europe/Kyiv',
      });
      expect(result[0]).toEqual(expectedKyiv.toJSDate());

      jest.useRealTimers();
    });
  });
});
