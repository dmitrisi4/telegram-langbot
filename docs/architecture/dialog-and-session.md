# Dialogs and Session

## Why a state store is needed

A Telegram bot lives in a sequence of short messages and callback updates. Without an external state store:

- progress of long scenarios is lost;
- it is difficult to scale the application to multiple instances;
- it is impossible to safely survive restarts.

## Approach

- store dialog state in `Redis` or in the DB;
- design all steps as explicit state transitions;
- maintain TTL for incomplete scenarios;
- provide the user with a button to return to the menu.

## Target States

- `idle`
- `onboarding.interface-language`
- `onboarding.learning-languages`
- `onboarding.test-mode`
- `onboarding.test-in-progress`
- `onboarding.schedule-timezone`
- `onboarding.schedule-days`
- `onboarding.schedule-times`
- `settings.menu`
- `settings.languages`
- `settings.test`
- `settings.schedule`

## Rules

- One update changes at most one state transition.
- Each state has an owner-handler.
- Any state knows how to correctly handle `/menu`.
- Telegram payload must contain only safe identifiers, without trusting arbitrary client input.
