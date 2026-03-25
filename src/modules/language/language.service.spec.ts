import { PrismaService } from '@infrastructure/prisma/prisma.service';
import { Test, type TestingModule } from '@nestjs/testing';
import type { Language, UserLanguage } from '@prisma/client';

import { LanguageService } from './language.service';

describe('LanguageService', () => {
  let service: LanguageService;
  let prismaService: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LanguageService,
        {
          provide: PrismaService,
          useValue: {
            language: {
              findMany: jest.fn(),
            },
            userLanguage: {
              upsert: jest.fn(),
              findMany: jest.fn(),
              update: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get<LanguageService>(LanguageService);
    prismaService = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAllActive', () => {
    it('should retrieve active languages sorted by name', async () => {
      const languages = [{ id: 1, name: 'English' }] as Language[];
      jest.spyOn(prismaService.language, 'findMany').mockResolvedValue(languages);

      const result = await service.findAllActive();

      expect(prismaService.language.findMany).toHaveBeenCalledWith({
        where: { is_active: true },
        orderBy: { name: 'asc' },
      });
      expect(result).toEqual(languages);
    });
  });

  describe('addUserLanguage', () => {
    it('should upsert the user language record to active', async () => {
      const userLang = { id: 1, user_id: 1, language_id: 2, status: 'active' } as UserLanguage;
      jest.spyOn(prismaService.userLanguage, 'upsert').mockResolvedValue(userLang);

      const result = await service.addUserLanguage(1, 2);

      expect(prismaService.userLanguage.upsert).toHaveBeenCalledWith({
        where: { user_id_language_id: { user_id: 1, language_id: 2 } },
        update: { status: 'active' },
        create: { user_id: 1, language_id: 2, status: 'active' },
      });
      expect(result).toEqual(userLang);
    });
  });

  describe('removeUserLanguage', () => {
    it('should update status to paused', async () => {
      jest.spyOn(prismaService.userLanguage, 'update').mockResolvedValue({} as UserLanguage);

      await service.removeUserLanguage(1, 2);

      expect(prismaService.userLanguage.update).toHaveBeenCalledWith({
        where: { user_id_language_id: { user_id: 1, language_id: 2 } },
        data: { status: 'paused' },
      });
    });
  });

  describe('getUserLanguages', () => {
    it('should retrieve active user languages with joined language details', async () => {
      const userLangs = [
        { id: 1, language: { id: 2, name: 'English' } },
      ] as unknown as (UserLanguage & { language: Language })[];
      jest.spyOn(prismaService.userLanguage, 'findMany').mockResolvedValue(userLangs);

      const result = await service.getUserLanguages(1);

      expect(prismaService.userLanguage.findMany).toHaveBeenCalledWith({
        where: { user_id: 1, status: 'active' },
        include: { language: true },
      });
      expect(result).toEqual(userLangs);
    });
  });
});
