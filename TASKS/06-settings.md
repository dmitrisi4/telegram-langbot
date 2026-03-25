# Task 06 — Settings

## Goal

- Phase: **5 (Settings)**
- Dependencies: `03-placement-test.md`, `04-schedule.md`

## Objective

Implement the settings menu: reconfiguring interface languages, learning languages, tests, schedule, pause and resume.

---

## Checklist

### TelegramModule (settings handlers)

- [x] `/settings` → State `settings.menu` — main settings menu with buttons:
  - [x] Change interface language
  - [x] Manage learning languages
  - [x] Retake test
  - [x] Set up schedule
  - [x] Pause / resume reminders
- [x] `settings.languages`: add language / remove language / pause
- [x] `settings.test`: select language → restart test (`startAttempt`)
- [x] `settings.schedule`: update schedule (same flow as in onboarding)
- [x] Pause reminders: `ScheduleService.disable(userId)` + `ReminderService.cancelAll(userId)`
- [x] Resume: `ScheduleService.enable(userId)` + `ReminderService.scheduleNext(userId)`
- [x] Any setting is edited separately, without a full re-onboarding

### Callback Payload

- [ ] `settings:languages`, `settings:test`, `settings:schedule`, `settings:pause`, `settings:resume`
- [ ] `lang:add:{languageId}`, `lang:remove:{languageId}`, `lang:pause:{languageId}`

### UX Rules

- [ ] Each settings flow has a "Back to menu" button
- [ ] Changes are confirmed by a message (`✅ Saved`)
- [ ] All actions are idempotent

---

## Definition of Done

- `npm run lint` — passes
- `npm run test` — passes
- E2E test: `/settings` → pause → resume
- E2E test: change of learning language without re-onboarding
