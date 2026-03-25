# Dialog Module

## Назначение

Модуль керування інтерактивними діалоговими сесіями.

## Відповідальність

- Створення та завершення сесій.
- Логування повідомлень користувача та асистента.
- Координація з AI сервісом.

## Публічне API

`DialogSessionService`:

- `startSession(userId, languageId)`: початок нової практики.
- `handleUserMessage(sessionId, content)`: обробка повідомлення та отримання відповіді.
- `endSession(sessionId)`: завершення та статистика.

## Залежності

- `PrismaModule`: збереження історії.
- `AIModule`: генерація відповідей.

## Схема даних

- Моделі `DialogSession`, `DialogMessage`.
  Richmond
