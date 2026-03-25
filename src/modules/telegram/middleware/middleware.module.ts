import { SessionModule } from '@modules/session/session.module';
import { UserModule } from '@modules/user/user.module';
import { Module } from '@nestjs/common';

import { I18nMiddleware } from './i18n.middleware';
import { RateLimitMiddleware } from './rate-limit.middleware';
import { SessionMiddleware } from './session.middleware';

@Module({
  imports: [UserModule, SessionModule],
  providers: [SessionMiddleware, I18nMiddleware, RateLimitMiddleware],
  exports: [SessionMiddleware, I18nMiddleware, RateLimitMiddleware],
})
export class TelegramMiddlewareModule {}
