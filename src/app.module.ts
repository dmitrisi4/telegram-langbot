import { appConfig } from '@config/app.config';
import { validationSchema } from '@config/validation.schema';
import { PrismaModule } from '@infrastructure/prisma/prisma.module';
import { AIModule } from '@modules/ai/ai.module';
import { DialogModule } from '@modules/dialog/dialog.module';
import { HealthModule } from '@modules/health/health.module';
import { I18nModule } from '@modules/i18n/i18n.module';
import { LanguageModule } from '@modules/language/language.module';
import { PlacementTestModule } from '@modules/placement-test/placement-test.module';
import { ReminderModule } from '@modules/reminder/reminder.module';
import { ScheduleModule } from '@modules/schedule/schedule.module';
import { SessionModule } from '@modules/session/session.module';
import { SettingsModule } from '@modules/settings/settings.module';
import { TelegramModule } from '@modules/telegram/telegram.module';
import { UserModule } from '@modules/user/user.module';
import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { LoggerModule, type Params } from 'nestjs-pino';

@Module({
  imports: [
    ConfigModule.forRoot({
      cache: true,
      envFilePath: ['.env.local', '.env'],
      isGlobal: true,
      load: [appConfig],
      validationSchema,
    }),
    LoggerModule.forRoot({
      pinoHttp: {
        level: process.env.NODE_ENV !== 'production' ? 'debug' : 'info',
        ...(process.env.NODE_ENV !== 'production'
          ? {
              transport: {
                target: 'pino-pretty',
                options: { colorize: true },
              },
            }
          : {}),
      },
    } as Params),
    BullModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        connection: {
          host: config.get<string>('app.redis.host', 'localhost'),
          port: config.get<number>('app.redis.port', 6379),
        },
      }),
    }),
    PrismaModule,
    HealthModule,
    TelegramModule,
    UserModule,
    LanguageModule,
    PlacementTestModule,
    ScheduleModule,
    ReminderModule,
    AIModule,
    DialogModule,
    SessionModule,
    SettingsModule,
    I18nModule,
  ],
})
export class AppModule {}
