# I18n Module

## Purpose

Module for internationalization (multi-language support) of the bot.

## Responsibility

- Providing translations for bot messages (en, uk).
- Middleware for automatic user language detection.

## Public API

`I18nService` (reused from `nestjs-i18n`):

- `t(key, options)`: retrieves translation by key.

## Dependencies

- `nestjs-i18n`: core library.

## Data Schema

- `en.json`, `uk.json` files.
