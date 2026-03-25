# Task 06 — Settings

## Мета

- Етап: **5 (Settings)**
- Залежності: `03-placement-test.md`, `04-schedule.md`

## Ціль

Реалізувати меню налаштувань: перенастройка мов інтерфейсу, мов навчання, тестів, розкладу, пауза і відновлення.

---

## Чеклист

### TelegramModule (settings handlers)

- [x] `/settings` → State `settings.menu` — головне меню налаштувань з кнопками:
  - [x] Змінити мову інтерфейсу
  - [x] Керувати мовами навчання
  - [x] Пройти тест заново
  - [x] Налаштувати розклад
  - [x] Поставити нагадування на паузу / відновити
- [x] `settings.languages`: додати мову / видалити мову / поставити на паузу
- [x] `settings.test`: вибір мови → запустити тест заново (`startAttempt`)
- [x] `settings.schedule`: оновлення розкладу (той самий flow що і в onboarding)
- [x] Пауза нагадувань: `ScheduleService.disable(userId)` + `ReminderService.cancelAll(userId)`
- [x] Відновлення: `ScheduleService.enable(userId)` + `ReminderService.scheduleNext(userId)`
- [x] Будь-яке налаштування редагується окремо, без повного повторного onboarding

### Callback payload

- [ ] `settings:languages`, `settings:test`, `settings:schedule`, `settings:pause`, `settings:resume`
- [ ] `lang:add:{languageId}`, `lang:remove:{languageId}`, `lang:pause:{languageId}`

### UX-правила

- [ ] Кожен settings flow має кнопку "Назад в меню"
- [ ] Зміни підтверджуються повідомленням (`✅ Збережено`)
- [ ] Усі дії ідемпотентні

---

## Definition of Done

- `npm run lint` — проходить
- `npm run test` — проходить
- E2E тест: `/settings` → пауза → відновлення
- E2E тест: зміна мови навчання без повторного onboarding
