# Task 03 — Placement Test

## Goal

- Phase: **3 (Placement test)**
- Dependencies: `02-onboarding.md`

## Objective

Implement the entry test scenario: catalog browsing, passing questions, saving results, queue for several languages.

---

## Checklist

### PlacementTestModule — Domain

- [x] `PlacementTestService.getActiveTest(languageId)` — get the active test
- [x] `PlacementTestService.startAttempt(userId, languageId)` → `placement_test_attempts`
- [x] `PlacementTestService.getNextQuestion(attemptId)` — next question
- [x] `PlacementTestService.submitAnswer(attemptId, questionId, answerPayload)` → `placement_test_answers`
- [x] `PlacementTestService.completeAttempt(attemptId)` → calculation of `score` and `detected_level`
- [x] `PlacementTestService.updateUserLevel(userId, languageId, level)`
- [x] Unit tests for all level calculation logic

### Test Queue (user_test_queue)

- [x] `TestQueueService.enqueue(userId, languageIds[])` — add languages to the queue
- [x] `TestQueueService.getNext(userId)` — next language from the queue
- [x] `TestQueueService.markDone(userId, languageId)` — mark as completed
- [x] Unit tests for `TestQueueService`

### TelegramModule (test handlers)

- [x] State `onboarding.test-mode`: mode selection (all / one / skip) → fill `user_test_queue`
- [x] State `onboarding.test-in-progress`: show question → answer buttons → `submitAnswer` → `getNextQuestion`
- [x] After the last question: `completeAttempt` → show result → move to next language in queue or finish
- [x] `/test` → manual start of test for a language
- [x] Callback payload: `test:answer:{answerId}`, `test:skip`, `test:start:{languageId}`

### Seeds

- [ ] Seed script for `placement_tests` and `placement_test_questions` (at least 1 test per language for dev)

---

## Definition of Done

- `npm run lint` — passes
- `npm run test` — passes
- Unit test for level calculation (different scenarios: 0%, 50%, 100% correct)
- E2E test for full test flow for one language
