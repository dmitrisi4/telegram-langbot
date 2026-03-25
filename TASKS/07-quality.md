# Task 07 — Operational Quality

## Goal

- Phase: **6 (Operational Quality)**
- Dependencies: all previous tasks

## Objective

Add metrics, structured logging, rate limiting, basic admin scenario, and a final check of the full stack.

---

## Checklist

### Structured Logging

- [ ] Replace `console.log` with a structured logger (e.g., `pino` or `winston`)
- [ ] Each log entry contains: `userId`, `action`, `timestamp`, `level`
- [ ] `reminder_jobs` log on `sent`, `failed`, `retry`
- [ ] Telegram errors are logged with `updateId` and `chatId`

### Metrics

- [ ] Health endpoint `GET /api/health` returns status of DB and Redis
- [ ] (Optional) `/api/metrics` in Prometheus or JSON format

### Rate Limiting

- [ ] Limit the number of callback updates from a single user (middleware)
- [ ] Flood protection for `/start` (do not recreate profile if it already exists)

### Admin Scenarios

- [ ] AdminModule: list of users, number of active schedules
- [ ] `AdminService.deactivateUser(userId)` — disable reminders
- [ ] `AdminService.toggleLanguage(languageId, isActive)` — enable/disable a language from the glossary
- [ ] Access limited to pre-defined `telegram_id`s (config)

### Final Audit

- [ ] `npm run lint` — 0 warnings
- [ ] `npm run test` — 100% passing tests
- [ ] `npm run test:e2e` — passes for `/start`, `/settings`, `/test`, `/schedule`
- [ ] Verify there are no floating promises
- [ ] Verify all public methods have an explicit return type
- [ ] Husky hooks do not require manual bypass

---

## Definition of Done

- `npm run lint` — passes
- `npm run test` — passes
- `GET /api/health` returns `200 OK` with information about DB and Redis
- All previous E2E tests remain green
