# Session Module

## Назначение

Модуль для керування станом діалогу користувача з ботом.

## Відповідальність

- Збереження поточного кроку onboarding або тестування.
- Тимчасове збереження даних між повідомленнями (payload).

## Публічне API

`SessionService`:

- `get(userId)`: отримання поточної сесії.
- `set(userId, state, step, payload)`: оновлення стану.
- `clear(userId)`: очищення сесії.

## Залежності

- `PrismaModule`: збереження `UserSession` (persistent session).

## Схема даних

- Модель `UserSession`.
  Richmond
