# Task 01 — Infrastructure

## Goal

- Phase: **1 (Engineering Framework)**
- Dependencies: none

## Objective

Prepare the infrastructure base: database schema, connection to Redis and BullMQ, environment configuration.

---

## Checklist

### Prisma

- [x] Initialize Prisma (`npx prisma init`)
- [x] Describe the schema in `prisma/schema.prisma` according to `data-model.md`:
  - [x] `users`
  - [x] `languages`
  - [x] `user_languages`
  - [x] `placement_tests`
  - [x] `placement_test_questions`
  - [x] `placement_test_attempts`
  - [x] `placement_test_answers`
  - [x] `user_test_queue`
  - [x] `study_schedules`
  - [x] `reminder_jobs`
  - [x] `user_sessions`
- [x] First migration: `npx prisma migrate dev --name init`
- [x] Add `PrismaModule` (global, with `PrismaService`)
- [x] Unit test for `PrismaService` (connection)

### Redis / BullMQ

- [x] Add `BullModule` to `AppModule` (connection to Redis)
- [x] Check connection (health-check or manual test)
- [x] Define queue names: `reminders`

### Config

- [x] Expand `.env.example`: `DATABASE_URL`, `REDIS_HOST`, `REDIS_PORT`, `TELEGRAM_BOT_TOKEN`
- [x] Verify config validation via `@nestjs/config` + `joi` or a schema via `class-validator`

### i18n

- [x] Add `nestjs-i18n` to `AppModule`
- [x] Create `src/i18n/` with localization files:
  - `en.json`
  - `uk.json` (or another language as needed)
- [x] Basic keys: `welcome`, `choose_language`, `choose_learning_languages`

### Infrastructure Module

- [x] `src/infrastructure/` folder (prisma, redis, bullmq adapters)
- [x] Ensure domain services do not import the Telegram API directly

---

## Definition of Done

- `npm run lint` — passes
- `npm run test` — passes
- Prisma schema matches `data-model.md`
- Redis and BullMQ are connected and documented in `.env.example`
