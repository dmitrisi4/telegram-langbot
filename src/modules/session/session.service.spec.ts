import { Test, type TestingModule } from '@nestjs/testing';
import { type Redis } from 'ioredis';

import { REDIS_CLIENT } from './session.constants';
import { SessionService } from './session.service';

describe('SessionService', () => {
  let service: SessionService;
  let redisClient: Partial<Redis>;

  beforeEach(async () => {
    redisClient = {
      get: jest.fn(),
      set: jest.fn(),
      del: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SessionService,
        {
          provide: REDIS_CLIENT,
          useValue: redisClient,
        },
      ],
    }).compile();

    service = module.get<SessionService>(SessionService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('get', () => {
    it('should return null if session is not found', async () => {
      (redisClient.get as jest.Mock).mockResolvedValue(null);

      const result = await service.get(1);

      expect(redisClient.get).toHaveBeenCalledWith('session:1');
      expect(result).toBeNull();
    });

    it('should parse and return session data if found', async () => {
      const mockData = { state: 'onboarding.test-mode', step: '1' };
      (redisClient.get as jest.Mock).mockResolvedValue(JSON.stringify(mockData));

      const result = await service.get(1);

      expect(result).toEqual(mockData);
    });

    it('should return null if parsing fails', async () => {
      (redisClient.get as jest.Mock).mockResolvedValue('invalid-json');

      const result = await service.get(1);

      expect(result).toBeNull();
    });
  });

  describe('set', () => {
    it('should stringify data and set it with TTL', async () => {
      await service.set(1, 'onboarding.test-mode', 'step1', { some: 'payload' });

      expect(redisClient.set).toHaveBeenCalledWith(
        'session:1',
        JSON.stringify({
          state: 'onboarding.test-mode',
          step: 'step1',
          payload: { some: 'payload' },
        }),
        'EX',
        86400, // 24 hours
      );
    });
  });

  describe('clear', () => {
    it('should delete the session key', async () => {
      await service.clear(1);

      expect(redisClient.del).toHaveBeenCalledWith('session:1');
    });
  });
});
