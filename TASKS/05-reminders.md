# Task 05 — Reminders

## Мета

- Етап: **4 (Розклад) — частина нагадувань**
- Залежності: `04-schedule.md`

## Ціль

Реалізувати надсилання нагадувань через BullMQ: постановка jobs, worker, retry, дедуплікація, логування.

---

## Чеклист

### ReminderModule — Domain

- [x] `ReminderService.scheduleNext(userId)` — розрахувати наступні слоти → покласти jobs в `BullMQ`
- [x] `ReminderService.cancelAll(userId)` — скасувати всі pending jobs при вимкненні розкладу
- [x] `ReminderService.logOutcome(jobId, status, error?)` → `reminder_jobs`
- [x] Ідемпотентна постановка: не дублювати job на той самий `(user_id, planned_for)`
- [x] Unit-тести для `ReminderService`

### BullMQ Worker

- [x] Черга `reminders`
- [x] Worker-процес (окремий entry point або `BullMQ` processor в модулі)
- [x] При обробці job:
  1. Отримати користувача
  2. Перевірити, що розклад активний
  3. Надіслати повідомлення через Telegram
  4. Записати `reminder_jobs.status = sent`, `sent_at`
  5. Викликати `ReminderService.scheduleNext(userId)` для наступного слоту
- [x] Retry при помилці Telegram API (max 3 спроби)
- [x] Dead-letter: після вичерпання retry записати `status = failed`, `error_message`

### Захист від дублів

- [x] Унікальний ключ job: `reminder:{userId}:{plannedForISO}`
- [x] Перевірка `reminder_jobs` перед додаванням нового запису

### i18n

- [x] Ключ для нагадування: `reminder.message`
- [x] Відображення дня і часу в таймзоні користувача

---

## Definition of Done

- `npm run lint` — проходить
- `npm run test` — проходить
- Unit-тест: `scheduleNext` не додає дублі
- Unit-тест: worker при вимкненому розкладі пропускає надсилання
- Integration тест: job обробляється і записується в `reminder_jobs`
