# Infrastructure

## Назначення

Інфраструктурний шар містить адаптери до зовнішніх систем: PostgreSQL (через Prisma), черг (BullMQ/Redis).
Цей шар ізолює domain-сервіси від деталей реалізації зовнішніх залежностей.

## Відповідальність

- Управління підключенням до БД (`PrismaService`).
- Надання глобального доступу до Prisma Client (`PrismaModule`).
- Визначення констант черг BullMQ (`QUEUES`).

**Не входить:**

- Бізнес-логіка будь-якого домену.
- Telegram API або будь-яка UI-логіка.

## Публічне API

| Exported        | Опис                                                            |
| --------------- | --------------------------------------------------------------- |
| `PrismaModule`  | Глобальний модуль — імпортувати лише в `AppModule`              |
| `PrismaService` | Доступний у всіх модулях без явного імпорту завдяки `@Global()` |
| `QUEUES`        | Константи імен черг BullMQ                                      |
| `QueueName`     | Union type для імен черг                                        |

## Залежності

- `@prisma/client` — Prisma ORM клієнт
- `@nestjs/bullmq` — NestJS обгортка для BullMQ

## Схема даних

Схема Prisma: [`prisma/schema.prisma`](../../../prisma/schema.prisma)

## Структура

```
src/infrastructure/
  prisma/
    prisma.module.ts     — @Global() NestJS модуль
    prisma.service.ts    — PrismaService (extends PrismaClient)
    prisma.service.spec.ts
  queues/
    queue.constants.ts   — QUEUES enum-like const
  README.md
```
