# Task 03 — Placement Test

## Мета

- Етап: **3 (Placement test)**
- Залежності: `02-onboarding.md`

## Ціль

Реалізувати сценарій вхідного тесту: перегляд каталогу, проходження запитань, збереження результату, чергу для кількох мов.

---

## Чеклист

### PlacementTestModule — Domain

- [x] `PlacementTestService.getActiveTest(languageId)` — отримати активний тест
- [x] `PlacementTestService.startAttempt(userId, languageId)` → `placement_test_attempts`
- [x] `PlacementTestService.getNextQuestion(attemptId)` — наступне запитання
- [x] `PlacementTestService.submitAnswer(attemptId, questionId, answerPayload)` → `placement_test_answers`
- [x] `PlacementTestService.completeAttempt(attemptId)` → підрахунок `score` і `detected_level`
- [x] `PlacementTestService.updateUserLevel(userId, languageId, level)`
- [x] Unit-тести для всієї логіки підрахунку рівня

### Черга тестів (user_test_queue)

- [x] `TestQueueService.enqueue(userId, languageIds[])` — додати мови в чергу
- [x] `TestQueueService.getNext(userId)` — наступна мова з черги
- [x] `TestQueueService.markDone(userId, languageId)` — відмітити як пройдено
- [x] Unit-тести для `TestQueueService`

### TelegramModule (test handlers)

- [x] State `onboarding.test-mode`: вибір режиму (всі / один / пропустити) → заповнити `user_test_queue`
- [x] State `onboarding.test-in-progress`: показ запитання → кнопки відповіді → `submitAnswer` → `getNextQuestion`
- [x] Після останнього запитання: `completeAttempt` → показати результат → перейти до наступної мови в черзі або завершити
- [x] `/test` → ручний запуск тесту по мові
- [x] Callback payload: `test:answer:{answerId}`, `test:skip`, `test:start:{languageId}`

### Seeds

- [ ] Seed-скрипт для `placement_tests` і `placement_test_questions` (хоча б 1 тест на мову для dev)

---

## Definition of Done

- `npm run lint` — проходить
- `npm run test` — проходить
- Unit-тест на підрахунок рівня (різні сценарії: 0%, 50%, 100% правильних)
- E2E тест для повного flow тесту по одній мові
