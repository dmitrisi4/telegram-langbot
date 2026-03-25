import { PrismaService } from '@infrastructure/prisma/prisma.service';
import { Test, type TestingModule } from '@nestjs/testing';
import type { UserTestQueue } from '@prisma/client';

import { TestQueueService } from './test-queue.service';

describe('TestQueueService', () => {
  let service: TestQueueService;
  let prismaService: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TestQueueService,
        {
          provide: PrismaService,
          useValue: {
            userTestQueue: {
              createMany: jest.fn(),
              findFirst: jest.fn(),
              delete: jest.fn(),
              deleteMany: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get<TestQueueService>(TestQueueService);
    prismaService = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('enqueue', () => {
    it('should add multiple languages to the queue', async () => {
      const userId = 1;
      const languageIds = [10, 20, 30];

      await service.enqueue(userId, languageIds);

      expect(prismaService.userTestQueue.createMany).toHaveBeenCalledWith({
        data: [
          { user_id: userId, language_id: 10, position: 1 },
          { user_id: userId, language_id: 20, position: 2 },
          { user_id: userId, language_id: 30, position: 3 },
        ],
      });
    });
  });

  describe('getNext', () => {
    it('should return the next item in the queue ordered by position', async () => {
      const userId = 1;
      const mockItem = { id: 123, user_id: userId, language_id: 10, position: 1 } as UserTestQueue;

      jest.spyOn(prismaService.userTestQueue, 'findFirst').mockResolvedValue(mockItem);

      const result = await service.getNext(userId);

      expect(prismaService.userTestQueue.findFirst).toHaveBeenCalledWith({
        where: { user_id: userId },
        orderBy: { position: 'asc' },
      });
      expect(result).toEqual(mockItem);
    });
  });

  describe('markDone', () => {
    it('should remove the language from the queue if it exists', async () => {
      const userId = 1;
      const languageId = 10;
      const mockItem = { id: 123, user_id: userId, language_id: languageId } as UserTestQueue;

      jest.spyOn(prismaService.userTestQueue, 'findFirst').mockResolvedValue(mockItem);
      jest.spyOn(prismaService.userTestQueue, 'delete').mockResolvedValue(mockItem);

      await service.markDone(userId, languageId);

      expect(prismaService.userTestQueue.findFirst).toHaveBeenCalledWith({
        where: { user_id: userId, language_id: languageId },
      });
      expect(prismaService.userTestQueue.delete).toHaveBeenCalledWith({
        where: { id: 123 },
      });
    });

    it('should do nothing if the language is not in the queue', async () => {
      jest.spyOn(prismaService.userTestQueue, 'findFirst').mockResolvedValue(null);

      await service.markDone(1, 999);

      expect(prismaService.userTestQueue.delete).not.toHaveBeenCalled();
    });
  });

  describe('clearQueue', () => {
    it('should remove all items for the user', async () => {
      await service.clearQueue(1);

      expect(prismaService.userTestQueue.deleteMany).toHaveBeenCalledWith({
        where: { user_id: 1 },
      });
    });
  });
});
