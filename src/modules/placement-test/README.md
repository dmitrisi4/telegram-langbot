# Placement Test Module

## Purpose

Module for conducting placement testing and determining language proficiency level.

## Responsibility

- Saving test questions.
- Calculating results and determining level (A1-C2).
- Managing the testing queue.

## Public API

`PlacementTestService`:

- `getActiveTest(languageId)`: retrieves the active test.
- `completeAttempt(attemptId)`: calculates score and level.
  `TestQueueService`:
- `addToQueue(userId, languageId)`: queue for testing.

## Dependencies

- `PrismaModule`: access to tests and answers.

## Data Schema

- `PlacementTest`, `PlacementTestQuestion`, `PlacementTestAttempt` models.
