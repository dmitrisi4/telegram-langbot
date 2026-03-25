# Telegram Module

## Purpose

Entry point for interacting with the bot via the Telegram API.

## Responsibility

- Processing messages, commands, and callback requests.
- Middleware operations (session, i18n, rate-limit).
- Coordination between domain modules and the user.

## Public API

`TelegramModule`:

- Set of Handlers (`OnboardingUpdate`, `PlacementTestUpdate`, `DialogUpdate`, `SettingsUpdate`, `AdminUpdate`).

## Dependencies

- `nestjs-telegraf`: Telegram integration.
- All domain modules of the system.

## Data Schema

- None (the module is responsible for transport).
