import { PrismaService } from '@infrastructure/prisma/prisma.service';
import { AIService } from '@modules/ai/ai.service';
import { Test, type TestingModule } from '@nestjs/testing';

import { DialogSessionService } from './dialog-session.service';

describe('DialogSessionService', () => {
  let service: DialogSessionService;

  const mockPrisma = {
    dialogSession: {
      create: jest.fn(),
      updateMany: jest.fn(),
      update: jest.fn(),
      findUnique: jest.fn(),
      findFirst: jest.fn(),
    },
    dialogMessage: {
      create: jest.fn(),
    },
  };

  const mockAIService = {
    generateResponse: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DialogSessionService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: AIService, useValue: mockAIService },
      ],
    }).compile();

    service = module.get<DialogSessionService>(DialogSessionService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('startSession', () => {
    it('should close old sessions and create a new one', async () => {
      const userId = 1;
      const langId = 2;
      const mockSession = { id: 10, user_id: userId, language_id: langId, status: 'active' };

      mockPrisma.dialogSession.create.mockResolvedValue(mockSession);
      mockPrisma.dialogSession.updateMany.mockResolvedValue({ count: 1 });

      const result = await service.startSession(userId, langId);

      expect(mockPrisma.dialogSession.updateMany).toHaveBeenCalled();
      expect(mockPrisma.dialogSession.create).toHaveBeenCalled();
      expect(result.id).toBe(10);
    });
  });

  describe('handleUserMessage', () => {
    it('should handle messages', async () => {
      const sessionId = 10;
      const content = 'Hello';
      const assistantResponse = 'Hi';
      const mockSession = {
        id: sessionId,
        user_id: 1,
        language: { code: 'en' },
        status: 'active',
      };

      mockPrisma.dialogSession.findUnique.mockResolvedValue(mockSession);
      mockAIService.generateResponse.mockResolvedValue(assistantResponse);
      mockPrisma.dialogMessage.create.mockResolvedValue({ id: 100 });

      const result = await service.handleUserMessage(sessionId, content);

      expect(result.assistantResponse).toBe(assistantResponse);
    });
  });
});
