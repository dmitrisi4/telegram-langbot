import { PrismaService } from '@infrastructure/prisma/prisma.service';
import { ScheduleService } from '@modules/schedule/schedule.service';
import { getQueueToken } from '@nestjs/bullmq';
import { Test, type TestingModule } from '@nestjs/testing';
import type { ReminderJob, StudySchedule } from '@prisma/client';

import { ReminderService } from './reminder.service';

describe('ReminderService', () => {
  let service: ReminderService;
  let prismaService: PrismaService;
  let scheduleService: ScheduleService;
  let reminderQueue: { add: jest.Mock };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReminderService,
        {
          provide: PrismaService,
          useValue: {
            reminderJob: {
              deleteMany: jest.fn(),
              create: jest.fn(),
              findFirst: jest.fn(),
              update: jest.fn(),
            },
          },
        },
        {
          provide: ScheduleService,
          useValue: {
            getByUserId: jest.fn(),
            getUpcomingSlots: jest.fn(),
          },
        },
        {
          provide: getQueueToken('reminders'),
          useValue: {
            add: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<ReminderService>(ReminderService);
    prismaService = module.get<PrismaService>(PrismaService);
    scheduleService = module.get<ScheduleService>(ScheduleService);
    reminderQueue = module.get<{ add: jest.Mock }>(getQueueToken('reminders'));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('scheduleNext', () => {
    const userId = 1;
    const mockSchedule = { id: 10, user_id: userId, is_enabled: true } as StudySchedule;
    const nextDate = new Date(Date.now() + 3600000); // 1 hour from now

    it('should do nothing if schedule is not found or disabled', async () => {
      jest.spyOn(scheduleService, 'getByUserId').mockResolvedValue(null);
      await service.scheduleNext(userId);
      expect(reminderQueue.add).not.toHaveBeenCalled();

      jest
        .spyOn(scheduleService, 'getByUserId')
        .mockResolvedValue({ ...mockSchedule, is_enabled: false } as StudySchedule);
      await service.scheduleNext(userId);
      expect(reminderQueue.add).not.toHaveBeenCalled();
    });

    it('should do nothing if no upcoming slots are found', async () => {
      jest.spyOn(scheduleService, 'getByUserId').mockResolvedValue(mockSchedule);
      jest.spyOn(scheduleService, 'getUpcomingSlots').mockResolvedValue([]);

      await service.scheduleNext(userId);

      expect(reminderQueue.add).not.toHaveBeenCalled();
    });

    it('should add job to BullMQ and record in DB', async () => {
      jest.spyOn(scheduleService, 'getByUserId').mockResolvedValue(mockSchedule);
      jest.spyOn(scheduleService, 'getUpcomingSlots').mockResolvedValue([nextDate]);

      await service.scheduleNext(userId);

      expect(reminderQueue.add).toHaveBeenCalledWith(
        'send-reminder',
        { userId },
        expect.objectContaining({
          jobId: `reminder:${userId}:${nextDate.getTime()}`,
          delay: expect.any(Number) as number,
        }),
      );

      expect(prismaService.reminderJob.deleteMany).toHaveBeenCalledWith({
        where: { user_id: userId, status: 'pending' },
      });

      expect(prismaService.reminderJob.create).toHaveBeenCalledWith({
        data: {
          user_id: userId,
          schedule_id: mockSchedule.id,
          planned_for: nextDate,
          status: 'pending',
        },
      });
    });
  });

  describe('processReminder', () => {
    it('should update the latest pending job to sent status', async () => {
      const userId = 1;
      const mockJob = { id: 500, user_id: userId, status: 'pending' } as ReminderJob;

      jest.spyOn(prismaService.reminderJob, 'findFirst').mockResolvedValue(mockJob);
      jest
        .spyOn(prismaService.reminderJob, 'update')
        .mockResolvedValue({ ...mockJob, status: 'sent' } as ReminderJob);

      await service.processReminder(userId);

      expect(prismaService.reminderJob.findFirst).toHaveBeenCalledWith({
        where: { user_id: userId, status: 'pending' },
        orderBy: { planned_for: 'asc' },
      });

      expect(prismaService.reminderJob.update).toHaveBeenCalledWith({
        where: { id: mockJob.id },
        data: expect.objectContaining({
          status: 'sent',
          sent_at: expect.any(Date) as Date,
        }) as Record<string, unknown>,
      });
    });

    it('should do nothing if no pending job is found', async () => {
      jest.spyOn(prismaService.reminderJob, 'findFirst').mockResolvedValue(null);

      await service.processReminder(1);

      expect(prismaService.reminderJob.update).not.toHaveBeenCalled();
    });
  });
});
