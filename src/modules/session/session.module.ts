import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { Redis } from 'ioredis';

import { REDIS_CLIENT } from './session.constants';
import { SessionService } from './session.service';

@Module({
  imports: [ConfigModule],
  providers: [
    {
      provide: REDIS_CLIENT,
      inject: [ConfigService],
      useFactory: (config: ConfigService): Redis => {
        const host = config.get<string>('app.redis.host', 'localhost');
        const port = config.get<number>('app.redis.port', 6379);
        return new Redis({ host, port });
      },
    },
    SessionService,
  ],
  exports: [SessionService],
})
export class SessionModule {}
