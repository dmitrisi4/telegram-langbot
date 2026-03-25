# Infrastructure

## Purpose

The infrastructure layer contains adapters for external systems: PostgreSQL (via Prisma), and queues (BullMQ/Redis).
This layer isolates domain services from the implementation details of external dependencies.

## Responsibility

- Database connection management (`PrismaService`).
- Providing global access to Prisma Client (`PrismaModule`).
- Defining BullMQ queue constants (`QUEUES`).

**Not Included:**

- Business logic for any domain.
- Telegram API or any UI logic.

## Public API

| Exported        | Description                                                          |
| --------------- | -------------------------------------------------------------------- |
| `PrismaModule`  | Global module — import only in `AppModule`                           |
| `PrismaService` | Accessible in all modules without explicit import due to `@Global()` |
| `QUEUES`        | BullMQ queue name constants                                          |
| `QueueName`     | Union type for queue names                                           |

## Dependencies

- `@prisma/client` — Prisma ORM client
- `@nestjs/bullmq` — NestJS wrapper for BullMQ

## Data Schema

Prisma Schema: [`prisma/schema.prisma`](../../../prisma/schema.prisma)

## Structure

```
src/infrastructure/
  prisma/
    prisma.module.ts     — @Global() NestJS module
    prisma.service.ts    — PrismaService (extends PrismaClient)
    prisma.service.spec.ts
  queues/
    queue.constants.ts   — QUEUES enum-like const
  README.md
```
