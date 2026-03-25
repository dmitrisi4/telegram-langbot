# Task 04 — Schedule

## Goal

- Phase: **4 (Schedule)**
- Dependencies: `02-onboarding.md`

## Objective

Implement study schedule settings: timezone, days of the week, times of day, generation of jobs for reminders.

---

## Checklist

### ScheduleModule — Domain

- [x] `ScheduleService.create(userId, dto)` — create/update schedule
- [x] `ScheduleService.getByUser(userId)` — get schedule
- [x] `ScheduleService.enable(userId)` / `disable(userId)` — enable/disable
- [x] `ScheduleService.getUpcomingSlots(userId, horizonHours)` — next slots (UTC)
- [x] All dates are stored in UTC, displayed in user's timezone
- [x] Unit tests: calculation of slots for different timezones and days of the week

### TelegramModule (schedule handlers)

- [x] State `onboarding.schedule-timezone`: select timezone → save
- [x] State `onboarding.schedule-days`: select days of fixed week (inline buttons with toggle)
- [x] State `onboarding.schedule-times`: input times of day (e.g., `09:00`, `18:00`)
- [x] `/schedule` → editing existing schedule
- [x] `settings.schedule` → same flow through settings
- [x] Callback payload: `schedule:day:{0-6}`, `schedule:time:{HH:MM}`, `schedule:toggle`

### Jobs

- [x] After saving schedule → call `ReminderService.scheduleNext(userId)`
- [x] Idempotent job addition (do not duplicate if already exists)

---

## Definition of Done

- `npm run lint` — passes
- `npm run test` — passes
- Unit test: schedule `Mon/Wed/Fri 09:00 UTC+3` → correct UTC slots
- Unit test: change of schedule cancels old jobs and adds new ones
