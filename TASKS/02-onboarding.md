# Task 02 — Onboarding

## Мета

- Етап: **2 (Onboarding)**
- Залежності: `01-infrastructure.md`

## Ціль

Реалізувати повний сценарій першого запуску бота: від `/start` до завершення onboarding з показом головного меню.

---

## Чеклист

### UserModule

- [x] `UserService.findOrCreate(telegramId, data)` — знайти або створити користувача
- [x] `UserService.updateInterfaceLanguage(userId, lang)`
- [x] `UserService.updateOnboardingStatus(userId, status)`
- [x] Unit-тести для `UserService`

### SessionModule

- [x] `SessionService.get(userId)` — отримати поточний стан діалогу
- [x] `SessionService.set(userId, state, step?, payload?)` — записати стан
- [x] `SessionService.clear(userId)` — скинути сесію
- [x] Зберігати в Redis з TTL
- [x] Unit-тести для `SessionService`

### LanguageModule

- [x] Seed-скрипт: початкові записи в `languages` (en, uk, de, fr, es, …)
- [x] `LanguageService.findAll()` — список всіх активних мов
- [x] `LanguageService.addUserLanguage(userId, languageId)`
- [x] `LanguageService.getUserLanguages(userId)`
- [x] Unit-тести для `LanguageService`

### TelegramModule (onboarding handlers)

- [x] `/start` → `findOrCreate` → якщо вже онбордингований → `idle`, якщо ні → `onboarding.interface-language`
- [x] State `onboarding.interface-language`: показати inline-кнопки з мовами інтерфейсу
- [x] State `onboarding.learning-languages`: показати мови для вивчення (чекбокси)
- [x] State `onboarding.test-mode`: вибір режиму тестування (всі / один / пропустити)
- [x] State `onboarding.schedule-timezone`: введення таймзони
- [x] Завершення → `onboarding_status = completed` → показати головне меню
- [x] Callback payload валідація (короткі, передбачувані ID)
- [x] `/menu` → перехід в `idle` з головного меню з будь-якого стану

### i18n

- [x] Ключі для onboarding: `onboarding.*`
- [x] Використання `interface_language` користувача для вибору локалі

---

## Definition of Done

- [x] `npm run lint` — проходить
- [x] `npm run test` — проходить
- [x] E2E тест для `/start` flow (мок Telegram)
- [x] Сесія відновлюється після рестарту процесу
