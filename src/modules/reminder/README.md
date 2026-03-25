# Reminder Module

## Purpose

Module for sending study reminders.

## Responsibility

- Scheduling regular reminders via BullMQ.
- Processing the reminder queue (Worker).
- Logging sending statuses.

## Public API

`ReminderService`:

- `scheduleNext(userId)`: schedules the next reminder.
- `cancelAll(userId)`: cancels all queues for the user.

## Dependencies

- `BullModule`: integration with Redis/BullMQ.
- `ScheduleModule`: retrieving user schedule.

## Data Schema

- `ReminderJob` model.
