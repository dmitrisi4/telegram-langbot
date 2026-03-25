# Модули и границы

## Принцип

Telegram handlers не содержат бизнес-логику. Они только:

- принимают update;
- извлекают пользователя и сессию;
- вызывают application service;
- рендерят ответ.

## Основные модули

### `TelegramModule`

- команды `/start`, `/menu`, `/settings`, `/test`, `/schedule`;
- обработка callback-кнопок;
- маппинг Telegram update -> application command.

### `UserModule`

- профиль пользователя;
- язык интерфейса;
- таймзона;
- статус onboarding;
- флаги активности.

### `LanguageModule`

- справочник поддерживаемых языков;
- языки пользователя;
- статусы языка: активен, на паузе.

### `PlacementTestModule`

- сценарий входного теста;
- вопросы и варианты;
- попытки прохождения;
- вычисление уровня;
- очередь тестов по нескольким языкам.

### `SessionModule`

- хранение текущего состояния диалога;
- восстановление шага onboarding или settings flow;
- TTL для сессий.

### `ScheduleModule`

- настройка дней недели и времени;
- хранение таймзоны;
- пересчет актуального расписания.

### `ReminderModule`

- постановка jobs в очередь;
- отправка напоминаний;
- retry и deduplication;
- логирование исходов.

### `I18nModule`

- перевод интерфейса;
- fallback language;
- локализация дат и дней недели.

### `AdminModule`

- диагностика;
- статистика;
- ручное включение и отключение справочников.

## Целевой layout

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

## Архитектурные запреты

- Нельзя обращаться к Telegram API напрямую из domain services.
- Нельзя хранить состояние диалога только в памяти процесса.
- Нельзя смешивать настройку интерфейса и данные о языках обучения.
- Нельзя привязывать напоминания к in-memory cron scheduler.
