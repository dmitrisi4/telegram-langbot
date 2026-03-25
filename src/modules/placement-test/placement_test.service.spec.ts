import { PrismaService } from '@infrastructure/prisma/prisma.service';
import { NotFoundException } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';

import { PlacementTestService } from './placement_test.service';

describe('PlacementTestService', () => {
  let service: PlacementTestService;
  let prisma: PrismaService;

  const mockPrisma = {
    placementTest: {
      findFirst: jest.fn(),
    },
    placementTestAttempt: {
      create: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    placementTestQuestion: {
      findMany: jest.fn(),
      count: jest.fn(),
      findUnique: jest.fn(),
    },
    placementTestAnswer: {
      create: jest.fn(),
    },
    userLanguage: {
      upsert: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PlacementTestService,
        {
          provide: PrismaService,
          useValue: mockPrisma,
        },
      ],
    }).compile();

    service = module.get<PlacementTestService>(PlacementTestService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getActiveTest', () => {
    it('should return the first active test for a language', async () => {
      const mockTest = { id: 1, language_id: 1, is_active: true };
      mockPrisma.placementTest.findFirst.mockResolvedValue(mockTest);

      const result = await service.getActiveTest(1);
      expect(result).toEqual(mockTest);
      expect(mockPrisma.placementTest.findFirst).toHaveBeenCalledWith({
        where: { language_id: 1, is_active: true },
      });
    });
  });

  describe('startAttempt', () => {
    it('should throw NotFoundException if no test is found', async () => {
      mockPrisma.placementTest.findFirst.mockResolvedValue(null);

      await expect(service.startAttempt(1, 1)).rejects.toThrow(NotFoundException);
    });

    it('should create a new attempt if test exists', async () => {
      mockPrisma.placementTest.findFirst.mockResolvedValue({ id: 10 });
      const mockAttempt = { id: 100, user_id: 1, test_id: 10, status: 'in_progress' };
      mockPrisma.placementTestAttempt.create.mockResolvedValue(mockAttempt);

      const result = await service.startAttempt(1, 1);
      expect(result).toEqual(mockAttempt);
      expect(mockPrisma.placementTestAttempt.create).toHaveBeenCalled();
    });
  });

  describe('completeAttempt', () => {
    it('should calculate score and level correctly (90% -> C1)', async () => {
      const mockAttempt = {
        id: 1,
        user_id: 123,
        language_id: 5,
        placement_test_id: 10,
        answers: [
          { question_id: 1, is_correct: true },
          { question_id: 2, is_correct: true },
          { question_id: 3, is_correct: true },
          { question_id: 4, is_correct: true },
          { question_id: 5, is_correct: true },
          { question_id: 6, is_correct: true },
          { question_id: 7, is_correct: true },
          { question_id: 8, is_correct: true },
          { question_id: 9, is_correct: true },
          { question_id: 10, is_correct: false },
        ],
      };

      mockPrisma.placementTestAttempt.findUnique.mockResolvedValue(mockAttempt);
      mockPrisma.placementTestQuestion.count.mockResolvedValue(10);
      mockPrisma.placementTestAttempt.update.mockImplementation(
        (args: { data: Record<string, unknown> }) =>
          Promise.resolve({ ...mockAttempt, ...args.data }),
      );

      const result = await service.completeAttempt(1);
      expect(result.score).toBe(90);
      expect(result.detected_level).toBe('C1');
      expect(mockPrisma.userLanguage.upsert).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { user_id_language_id: { user_id: 123, language_id: 5 } },
          create: { user_id: 123, language_id: 5, current_level: 'C1' },
        }),
      );
    });
  });
});
