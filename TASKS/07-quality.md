# Task 07 — Operational Quality

## Мета

- Етап: **6 (Операційна якість)**
- Залежності: всі попередні задачі

## Ціль

Додати метрики, структуровані логи, rate limiting, базовий admin-сценарій і фінальну перевірку всього стеку.

---

## Чеклист

### Structured Logging

- [ ] Замінити `console.log` на структурований logger (наприклад, `pino` або winston)
- [ ] Кожен log запис містить: `userId`, `action`, `timestamp`, `level`
- [ ] `reminder_jobs` пишуть у лог при `sent`, `failed`, `retry`
- [ ] Telegram errors логуються з `updateId` та `chatId`

### Metrics

- [ ] Health endpoint `GET /api/health` повертає статус БД і Redis
- [ ] (Опціонально) `/api/metrics` у форматі Prometheus або JSON

### Rate Limiting

- [ ] Обмежити кількість callback updates від одного користувача (middleware)
- [ ] Захист від флуду на `/start` (не перестворювати профіль якщо вже є)

### Admin сценарії

- [ ] AdminModule: список користувачів, кількість активних розкладів
- [ ] `AdminService.deactivateUser(userId)` — вимкнути нагадування
- [ ] `AdminService.toggleLanguage(languageId, isActive)` — включити/виключити мову з довідника
- [ ] Доступ тільки для заздалегідь визначених `telegram_id` (конфіг)

### Фінальний аудит

- [ ] `npm run lint` — 0 попереджень
- [ ] `npm run test` — 100% прохідних тестів
- [ ] `npm run test:e2e` — проходить для `/start`, `/settings`, `/test`, `/schedule`
- [ ] Перевірити, що немає floating promises
- [ ] Перевірити, що всі публічні методи мають явний return type
- [ ] Husky hooks не потребують ручного обходу

---

## Definition of Done

- `npm run lint` — проходить
- `npm run test` — проходить
- `GET /api/health` повертає `200 OK` з інформацією про БД і Redis
- Всі попередні E2E тести залишаються зеленими
