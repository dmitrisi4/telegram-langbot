# Placement Test Module

## Назначение

Модуль для проведення вхідного тестування та визначення рівня володіння мовою.

## Відповідальність

- Збереження питань тестів.
- Розрахунок результатів та визначення рівня (A1-C2).
- Керування чергою тестування.

## Публічне API

`PlacementTestService`:

- `getActiveTest(languageId)`: отримання активного тесту.
- `completeAttempt(attemptId)`: розрахунок балів та рівня.
  `TestQueueService`:
- `addToQueue(userId, languageId)`: черга на проходження.

## Залежності

- `PrismaModule`: доступ до тестів та відповідей.

## Схема даних

- Моделі `PlacementTest`, `PlacementTestQuestion`, `PlacementTestAttempt`.
