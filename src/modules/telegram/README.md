# Telegram Module

## Назначение

Вхідна точка для взаємодії з ботом через Telegram API.

## Відповідальність

- Обробка повідомлень, команд та callback-запитів.
- Робота middleware (session, i18n, rate-limit).
- Координація між domain-модулями та користувачем.

## Публічне API

`TelegramModule`:

- Набір Handlers (`OnboardingUpdate`, `PlacementTestUpdate`, `DialogUpdate`, `SettingsUpdate`, `AdminUpdate`).

## Залежності

- `nestjs-telegraf`: інтеграція з Telegram.
- Всі доменні модулі системи.

## Схема даних

- Відсутня (модуль відповідає за транспорт).
  Richmond
