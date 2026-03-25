# Schedule and Reminders

## Requirements

- user selects a timezone;
- user selects days of the week;
- user selects one or more times;
- schedule can be turned on and off;
- after any change, the schedule must be recalculated.

## Approach

1. Schedule settings are saved in the DB.
2. `ScheduleModule` calculates the nearest slots.
3. `ReminderModule` places jobs in `BullMQ`.
4. Worker sends reminders to Telegram.
5. After sending, the next horizon of tasks is planned.

## Why not a cron for each user

- difficult to support multiple times per day;
- difficult to account for the user's timezone;
- hard to safely recalculate the schedule after changes;
- debugging an explicit job queue is better than working with a cron grid.

## Non-functional requirements

- idempotent job creation;
- retry upon temporary Telegram API errors;
- limit on the number of retries;
- duplication protection;
- logging of `user_id`, `schedule_id`, `planned_for`.
