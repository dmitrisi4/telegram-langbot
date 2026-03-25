import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TelegrafModule } from 'nestjs-telegraf';

import { AdminModule } from '../admin/admin.module';
import { DialogModule } from '../dialog/dialog.module';
import { I18nModule } from '../i18n/i18n.module';
import { LanguageModule } from '../language/language.module';
import { PlacementTestModule } from '../placement-test/placement-test.module';
import { ReminderModule } from '../reminder/reminder.module';
import { ScheduleModule } from '../schedule/schedule.module';
import { SessionModule } from '../session/session.module';
import { SettingsModule } from '../settings/settings.module';
import { UserModule } from '../user/user.module';
import { AdminUpdate } from './handlers/admin.update';
import { DialogUpdate } from './handlers/dialog.update';
import { OnboardingUpdate } from './handlers/onboarding.update';
import { PlacementTestUpdate } from './handlers/placement-test.update';
import { ScheduleUpdate } from './handlers/schedule.update';
import { I18nMiddleware } from './middleware/i18n.middleware';
import { TelegramMiddlewareModule } from './middleware/middleware.module';
import { RateLimitMiddleware } from './middleware/rate-limit.middleware';
import { SessionMiddleware } from './middleware/session.middleware';

@Module({
  imports: [
    TelegrafModule.forRootAsync({
      imports: [ConfigModule, TelegramMiddlewareModule],
      inject: [ConfigService, SessionMiddleware, I18nMiddleware, RateLimitMiddleware],
      useFactory: (
        config: ConfigService,
        sessionMid: SessionMiddleware,
        i18nMid: I18nMiddleware,
        rateLimitMid: RateLimitMiddleware,
      ) => ({
        token: config.get<string>('app.telegram.botToken', 'fake-token'),
        middlewares: [sessionMid.middleware(), i18nMid.middleware(), rateLimitMid.middleware()],
      }),
    }),
    TelegramMiddlewareModule,
    UserModule,
    SessionModule,
    LanguageModule,
    PlacementTestModule,
    DialogModule,
    ScheduleModule,
    SettingsModule,
    AdminModule,
    ReminderModule,
    I18nModule,
  ],
  providers: [OnboardingUpdate, AdminUpdate, PlacementTestUpdate, ScheduleUpdate, DialogUpdate],
})
export class TelegramModule {}
