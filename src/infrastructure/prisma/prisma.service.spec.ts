import { PrismaService } from '@infrastructure/prisma/prisma.service';
import { type ConfigService } from '@nestjs/config';
import type { PrismaClient } from '@prisma/client';

describe('PrismaService', () => {
  let service: PrismaService;
  let connectSpy: jest.SpyInstance;
  let disconnectSpy: jest.SpyInstance;

  beforeEach(() => {
    // Provide a mock ConfigService that returns a dummy DATABASE_URL
    const mockConfig = {
      getOrThrow: jest.fn().mockReturnValue('postgresql://localhost:5432/test'),
    } as unknown as ConfigService;

    service = new PrismaService(mockConfig);

    // Cast to PrismaClient to access $connect/$disconnect for spying
    const client = service as unknown as PrismaClient;
    connectSpy = jest.spyOn(client, '$connect').mockResolvedValue(undefined);
    disconnectSpy = jest.spyOn(client, '$disconnect').mockResolvedValue(undefined);
  });

  afterEach(async () => {
    // Ensure disconnect is always called to prevent any open handles
    await service.onModuleDestroy();
    jest.restoreAllMocks();
  });

  it('should call $connect on onModuleInit', async () => {
    await service.onModuleInit();

    expect(connectSpy).toHaveBeenCalledTimes(1);
  });

  it('should call $disconnect on onModuleDestroy', async () => {
    await service.onModuleDestroy();

    expect(disconnectSpy).toHaveBeenCalledTimes(1);
  });
});
