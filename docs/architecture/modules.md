# Modules and Boundaries

## Principle

Telegram handlers do not contain business logic. They only:

- receive an update;
- extract the user and session;
- call an application service;
- render the response.

## Main Modules

### `TelegramModule`

- commands `/start`, `/menu`, `/settings`, `/test`, `/schedule`;
- callback button processing;
- mapping Telegram update -> application command.

### `UserModule`

- user profile;
- interface language;
- timezone;
- onboarding status;
- activity flags.

### `LanguageModule`

- glossary of supported languages;
- user languages;
- language statuses: active, on pause.

### `PlacementTestModule`

- placement test scenario;
- questions and options;
- test attempts;
- level calculation;
- test queue for multiple languages.

### `SessionModule`

- storage of the current dialog state;
- restoration of the onboarding or settings flow step;
- TTL for sessions.

### `ScheduleModule`

- configuration of days of the week and times;
- timezone storage;
- recalculation of the current schedule.

### `ReminderModule`

- putting jobs into the queue;
- sending reminders;
- retry and deduplication;
- outcome logging.

### `I18nModule`

- interface translation;
- fallback language;
- localization of dates and days of the week.

### `AdminModule`

- diagnostics;
- statistics;
- manual enabling and disabling of glossaries.

## Target Layout

```text
src/
  common/
  config/
  infrastructure/
  modules/
    admin/
    health/
    i18n/
    language/
    placement-test/
    reminder/
    schedule/
    session/
    settings/
    telegram/
    user/
```

## Architectural Prohibitions

- Do not access the Telegram API directly from domain services.
- Do not store dialog state only in process memory.
- Do not mix interface configuration and learning language data.
- Do not tie reminders to an in-memory cron scheduler.
