import { Injectable } from '@nestjs/common';
import type { Middleware } from 'telegraf';

import type { AppContext } from './session.middleware';

@Injectable()
export class I18nMiddleware {
  /**
   * Creates a Telegraf middleware that extracts the user's interface language and puts it
   * somewhere accessible, or simply relies on a custom context property for the i18n resolver.
   *
   * Note: `nestjs-i18n` handles context automatically over HTTP. In Telegraf, we usually
   * need to pass the locale directly when calling translation methods, or use an I18nContext.
   */
  middleware(): Middleware<AppContext> {
    return async (ctx, next) => {
      // This is a stub for potential contextual setup.
      // We define it mostly as a placeholder if we need it later.
      // The actual resolver can use `ctx.user.interface_language`.

      // Try attaching it to native context if needed by a custom resolver
      if (ctx.user?.interface_language) {
        (ctx as AppContext & { i18nLang?: string }).i18nLang = ctx.user.interface_language;
      }

      await next();
    };
  }
}
