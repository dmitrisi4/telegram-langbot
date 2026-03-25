import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AcceptLanguageResolver, I18nModule as NestI18nModule, QueryResolver } from 'nestjs-i18n';
import { join } from 'path';

/**
 * I18n module bootstrapping `nestjs-i18n` for the entire application.
 *
 * Resolvers (in priority order):
 * 1. `?lang=` query param (useful for debugging)
 * 2. `Accept-Language` HTTP header
 *
 * Falls back to `en` when no resolver matches.
 */
@Module({
  imports: [
    NestI18nModule.forRootAsync({
      imports: [ConfigModule],
      resolvers: [new QueryResolver(['lang']), AcceptLanguageResolver],
      useFactory: () => ({
        fallbackLanguage: 'en',
        loaderOptions: {
          path: join(process.cwd(), 'src/i18n/'),
          watch: true,
        },
      }),
    }),
  ],
  exports: [NestI18nModule],
})
export class I18nModule {}
