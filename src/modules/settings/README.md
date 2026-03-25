# Settings Module

## Purpose

Module for changing user profile settings.

## Responsibility

- Displaying the settings menu.
- Coordination with other modules for changing languages, schedule, and starting tests.

## Public API

`SettingsUpdate` (Telegram Handler):

- `/settings`: calls the menu.

## Dependencies

- `UserModule`, `LanguageModule`, `ScheduleModule`: changing the respective data.

## Data Schema

- Uses existing user and schedule models.
