# Schedule Module

## Purpose

Module for managing the user's study schedule.

## Responsibility

- Calculating study slots based on timezone.
- Saving selected days and time.
- Determining the next moment for a reminder.

## Public API

`ScheduleService`:

- `createOrUpdate(userId, data)`: saves the schedule.
- `getNextSlot(userId)`: calculates the next study time (luxon).

## Dependencies

- `PrismaModule`: saving `StudySchedule`.
- `luxon`: time management.

## Data Schema

- `StudySchedule` model.
