# Технологический стек

## Базовый стек

- `Node.js 20 LTS`
- `npm 10`
- `TypeScript 5`
- `NestJS 11`

## Telegram

- `telegraf` как низкоуровневый Telegram SDK
- `nestjs-telegraf` как Nest-интеграция

Причина:

- Nest получает привычную DI-модель и модульность;
- Telegraf хорошо подходит для inline-кнопок, callback flow и middleware.

## Данные

- `PostgreSQL 16` для основной БД
- `Prisma` как ORM и схема миграций

Причина:

- строгая схема данных;
- удобные миграции;
- хорошая типизация на TypeScript;
- прозрачная работа с отношениями между пользователем, языками, тестами и расписанием.

## Фоновые задачи

- `Redis 7`
- `BullMQ`

Причина:

- надежное планирование напоминаний;
- retry и dead-letter сценарии;
- отдельные worker-процессы;
- простой контроль повторных отправок.

## Валидация и конфигурация

- `@nestjs/config`
- `class-validator`
- `class-transformer`

Причина:

- DTO-валидация через `ValidationPipe`;
- централизованная работа с env-переменными;
- консистентная типизация входных данных.

## Качество

- `ESLint`
- `Prettier`
- `Husky`
- `lint-staged`

## Тестирование

- `Jest`
- `Supertest`
- unit tests для domain/service логики
- e2e tests для HTTP и Telegram entrypoints

## Что не берем на старте

- микросервисы;
- event bus вне очередей;
- MongoDB;
- cron на каждого пользователя;
- тяжелую админку до появления реального операционного запроса.
