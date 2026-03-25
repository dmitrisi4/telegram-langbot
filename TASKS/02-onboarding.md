# Task 02 — Onboarding

## Goal

- Phase: **2 (Onboarding)**
- Dependencies: `01-infrastructure.md`

## Objective

Implement the full scenario for the first bot launch: from `/start` to completing onboarding and showing the main menu.

---

## Checklist

### UserModule

- [x] `UserService.findOrCreate(telegramId, data)` — find or create a user
- [x] `UserService.updateInterfaceLanguage(userId, lang)`
- [x] `UserService.updateOnboardingStatus(userId, status)`
- [x] Unit tests for `UserService`

### SessionModule

- [x] `SessionService.get(userId)` — get current dialog state
- [x] `SessionService.set(userId, state, step?, payload?)` — record state
- [x] `SessionService.clear(userId)` — reset session
- [x] Store in Redis with TTL
- [x] Unit tests for `SessionService`

### LanguageModule

- [x] Seed script: initial entries in `languages` (en, uk, de, fr, es, …)
- [x] `LanguageService.findAll()` — list of all active languages
- [x] `LanguageService.addUserLanguage(userId, languageId)`
- [x] `LanguageService.getUserLanguages(userId)`
- [x] Unit tests for `LanguageService`

### TelegramModule (onboarding handlers)

- [x] `/start` → `findOrCreate` → if already onboarded → `idle`, if not → `onboarding.interface-language`
- [x] State `onboarding.interface-language`: show inline buttons with interface languages
- [x] State `onboarding.learning-languages`: show languages for study (checkboxes)
- [x] State `onboarding.test-mode`: select testing mode (all / one / skip)
- [x] State `onboarding.schedule-timezone`: input timezone
- [x] Completion → `onboarding_status = completed` → show main menu
- [x] Callback payload validation (short, predictable IDs)
- [x] `/menu` → transition to `idle` from the main menu from any state

### i18n

- [x] Keys for onboarding: `onboarding.*`
- [x] Use the user's `interface_language` to select locale

---

## Definition of Done

- [x] `npm run lint` — passes
- [x] `npm run test` — passes
- [x] E2E test for `/start` flow (Telegram mock)
- [x] Session is restored after process restart
