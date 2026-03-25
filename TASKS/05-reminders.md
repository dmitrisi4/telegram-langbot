# Task 05 — Reminders

## Goal

- Phase: **4 (Schedule) — reminders part**
- Dependencies: `04-schedule.md`

## Objective

Implement sending reminders via BullMQ: placing jobs, worker, retry, deduplication, logging.

---

## Checklist

### ReminderModule — Domain

- [x] `ReminderService.scheduleNext(userId)` — calculate next slots → place jobs in `BullMQ`
- [x] `ReminderService.cancelAll(userId)` — cancel all pending jobs when the schedule is disabled
- [x] `ReminderService.logOutcome(jobId, status, error?)` → `reminder_jobs`
- [x] Idempotent creation: do not duplicate jobs for the same `(user_id, planned_for)`
- [x] Unit tests for `ReminderService`

### BullMQ Worker

- [x] `reminders` queue
- [x] Worker process (separate entry point or `BullMQ` processor in the module)
- [x] When processing a job:
  1. Get the user
  2. Check that the schedule is active
  3. Send a message via Telegram
  4. Record `reminder_jobs.status = sent`, `sent_at`
  5. Call `ReminderService.scheduleNext(userId)` for the next slot
- [x] Retry upon Telegram API error (max 3 attempts)
- [x] Dead-letter: after retries are exhausted, record `status = failed`, `error_message`

### Duplicate Protection

- [x] Unique job key: `reminder:{userId}:{plannedForISO}`
- [x] Check `reminder_jobs` before adding a new record

### i18n

- [x] Key for reminder: `reminder.message`
- [x] Display day and time in the user's timezone

---

## Definition of Done

- `npm run lint` — passes
- `npm run test` — passes
- Unit test: `scheduleNext` does not add duplicates
- Unit test: worker skips sending if the schedule is disabled
- Integration test: job is processed and recorded in `reminder_jobs`
