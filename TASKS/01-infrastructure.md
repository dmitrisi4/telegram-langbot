# Task 01 — Infrastructure

## Мета

- Етап: **1 (Інженерний каркас)**
- Залежності: немає

## Ціль

Підготувати інфраструктурну базу: схему бази даних, підключення до Redis та BullMQ, конфігурацію середовища.

---

## Чеклист

### Prisma

- [x] Ініціалізувати Prisma (`npx prisma init`)
- [x] Описати схему `prisma/schema.prisma` по `data-model.md`:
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
- [x] Першу міграцію: `npx prisma migrate dev --name init`
- [x] Додати `PrismaModule` (глобальний, з `PrismaService`)
- [x] Unit-тест на `PrismaService` (підключення)

### Redis / BullMQ

- [x] Додати `BullModule` в `AppModule` (підключення до Redis)
- [x] Перевірити підключення (health-check або ручний тест)
- [x] Визначити назви черг: `reminders`

### Config

- [x] Розширити `.env.example`: `DATABASE_URL`, `REDIS_HOST`, `REDIS_PORT`, `TELEGRAM_BOT_TOKEN`
- [x] Перевірити валідацію конфіга через `@nestjs/config` + `joi` або схему через `class-validator`

### i18n

- [x] Додати `nestjs-i18n` до `AppModule`
- [x] Створити `src/i18n/` з файлами локалізації:
  - `en.json`
  - `uk.json` (або інша мова за потребою)
- [x] Базові ключі: `welcome`, `choose_language`, `choose_learning_languages`

### Infrastructure модуль

- [x] Папка `src/infrastructure/` (prisma, redis, bullmq адаптери)
- [x] Переконатись, що domain services не імпортують Telegram API напряму

---

## Definition of Done

- `npm run lint` — проходить
- `npm run test` — проходить
- Prisma schema відповідає `data-model.md`
- Redis та BullMQ підключені та задокументовані в `.env.example`
