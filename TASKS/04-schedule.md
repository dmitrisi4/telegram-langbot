# Task 04 — Schedule

## Мета

- Етап: **4 (Розклад)**
- Залежності: `02-onboarding.md`

## Ціль

Реалізувати налаштування розкладу навчання: таймзона, дні тижня, часи дня, генерація jobs для нагадувань.

---

## Чеклист

### ScheduleModule — Domain

- [x] `ScheduleService.create(userId, dto)` — створити/оновити розклад
- [x] `ScheduleService.getByUser(userId)` — отримати розклад
- [x] `ScheduleService.enable(userId)` / `disable(userId)` — увімкнути/вимкнути
- [x] `ScheduleService.getUpcomingSlots(userId, horizonHours)` — наступні слоти (UTC)
- [x] Усі дати зберігаються в UTC, відображаються в таймзоні користувача
- [x] Unit-тести: розрахунок слотів для різних таймзон і днів тижня

### TelegramModule (schedule handlers)

- [x] State `onboarding.schedule-timezone`: вибір таймзони → зберегти
- [x] State `onboarding.schedule-days`: вибір днів тижня (інлайн-кнопки з toggle)
- [x] State `onboarding.schedule-times`: введення часів дня (наприклад, `09:00`, `18:00`)
- [x] `/schedule` → редагування існуючого розкладу
- [x] `settings.schedule` → той самий flow через налаштування
- [x] Callback payload: `schedule:day:{0-6}`, `schedule:time:{HH:MM}`, `schedule:toggle`

### Jobs

- [x] Після збереження розкладу → викликати `ReminderService.scheduleNext(userId)`
- [x] Ідемпотентне додавання job (не дублювати якщо вже є)

---

## Definition of Done

- `npm run lint` — проходить
- `npm run test` — проходить
- Unit-тест: розклад `Mon/Wed/Fri 09:00 UTC+3` → правильні UTC слоти
- Unit-тест: зміна розкладу скасовує старі jobs і додає нові
