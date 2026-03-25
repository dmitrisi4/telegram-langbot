# Data Model

## Key Entities

### `users`

- `id`
- `telegram_id`
- `username`
- `first_name`
- `last_name`
- `interface_language`
- `timezone`
- `onboarding_status`
- `is_active`
- `created_at`
- `updated_at`

### `languages`

- `id`
- `code`
- `name`
- `is_active`

### `user_languages`

- `id`
- `user_id`
- `language_id`
- `status`
- `current_level`
- `last_test_attempt_id`
- `created_at`
- `updated_at`

### `placement_tests`

- `id`
- `language_id`
- `version`
- `title`
- `is_active`

### `placement_test_questions`

- `id`
- `placement_test_id`
- `order`
- `type`
- `difficulty`
- `question_payload`
- `correct_answer_payload`

### `placement_test_attempts`

- `id`
- `user_id`
- `language_id`
- `placement_test_id`
- `status`
- `score`
- `detected_level`
- `started_at`
- `completed_at`

### `placement_test_answers`

- `id`
- `attempt_id`
- `question_id`
- `answer_payload`
- `is_correct`

### `user_test_queue`

- `id`
- `user_id`
- `language_id`
- `status`
- `position`

### `study_schedules`

- `id`
- `user_id`
- `timezone`
- `is_enabled`
- `days_of_week`
- `times_of_day`
- `created_at`
- `updated_at`

### `reminder_jobs`

- `id`
- `user_id`
- `schedule_id`
- `planned_for`
- `status`
- `sent_at`
- `error_message`

### `user_sessions`

- `id`
- `user_id`
- `state`
- `step`
- `payload`
- `expires_at`

## Invariants

- A user has one `interface_language` but multiple `learning_languages`.
- There can be multiple test attempts for one language, but only the last one is considered current.
- A user has one active schedule, but it can include multiple days and times.
- A user cannot have two active reminder jobs for the same moment.
