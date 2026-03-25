# Session Module

## Purpose

Module for managing the state of the user's dialog with the bot.

## Responsibility

- Saving the current step of onboarding or testing.
- Temporary storage of data between messages (payload).

## Public API

`SessionService`:

- `get(userId)`: retrieves the current session.
- `set(userId, state, step, payload)`: updates the state.
- `clear(userId)`: clears the session.

## Dependencies

- `PrismaModule`: saving `UserSession` (persistent session).

## Data Schema

- `UserSession` model.
