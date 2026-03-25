import { PrismaService } from '@infrastructure/prisma/prisma.service';
import { Test, type TestingModule } from '@nestjs/testing';
import type { User } from '@prisma/client';

import { UserService } from './user.service';

describe('UserService', () => {
  let service: UserService;
  let prismaService: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserService,
        {
          provide: PrismaService,
          useValue: {
            user: {
              findUnique: jest.fn(),
              create: jest.fn(),
              update: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get<UserService>(UserService);
    prismaService = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findOrCreate', () => {
    const telegramId = 123456789n;
    const userData = {
      username: 'johndoe',
      first_name: 'John',
      last_name: 'Doe',
    };

    it('should create a new user if not found', async () => {
      const createdUser = { id: 1, telegram_id: telegramId, ...userData } as unknown as User;

      jest.spyOn(prismaService.user, 'findUnique').mockResolvedValue(null);
      jest.spyOn(prismaService.user, 'create').mockResolvedValue(createdUser);

      const result = await service.findOrCreate(telegramId, userData);

      expect(prismaService.user.findUnique).toHaveBeenCalledWith({
        where: { telegram_id: telegramId },
      });
      expect(prismaService.user.create).toHaveBeenCalledWith({
        data: { telegram_id: telegramId, ...userData },
      });
      expect(result).toEqual(createdUser);
    });

    it('should update existing user profile if found', async () => {
      const existingUser = {
        id: 1,
        telegram_id: telegramId,
        username: 'old',
        first_name: 'Old',
        last_name: 'Old',
      } as unknown as User;
      const updatedUser = { id: 1, telegram_id: telegramId, ...userData } as unknown as User;

      jest.spyOn(prismaService.user, 'findUnique').mockResolvedValue(existingUser);
      jest.spyOn(prismaService.user, 'update').mockResolvedValue(updatedUser);

      const result = await service.findOrCreate(telegramId, userData);

      expect(prismaService.user.update).toHaveBeenCalledWith({
        where: { telegram_id: telegramId },
        data: userData,
      });
      expect(result).toEqual(updatedUser);
    });
  });

  describe('updateInterfaceLanguage', () => {
    it('should update the interface language', async () => {
      const user = { id: 1, interface_language: 'uk' } as unknown as User;
      jest.spyOn(prismaService.user, 'update').mockResolvedValue(user);

      const result = await service.updateInterfaceLanguage(1, 'uk');

      expect(prismaService.user.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { interface_language: 'uk' },
      });
      expect(result).toEqual(user);
    });
  });

  describe('updateOnboardingStatus', () => {
    it('should update onboarding status', async () => {
      const user = { id: 1, onboarding_status: 'completed' } as unknown as User;
      jest.spyOn(prismaService.user, 'update').mockResolvedValue(user);

      const result = await service.updateOnboardingStatus(1, 'completed');

      expect(prismaService.user.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { onboarding_status: 'completed' },
      });
      expect(result).toEqual(user);
    });
  });
});
