# Dialog Module

## Purpose

Module for managing interactive dialog sessions.

## Responsibility

- Creating and ending sessions.
- Logging user and assistant messages.
- Coordination with the AI service.

## Public API

`DialogSessionService`:

- `startSession(userId, languageId)`: starts a new practice session.
- `handleUserMessage(sessionId, content)`: processes a message and gets a response.
- `endSession(sessionId)`: completion and statistics.

## Dependencies

- `PrismaModule`: history saving.
- `AIModule`: response generation.

## Data Schema

- `DialogSession`, `DialogMessage` models.
