# User Scenario

## First Launch

1. User sends `/start`.
2. Bot creates a profile or retrieves an existing one.
3. Bot asks for the preferred interface language.
4. Bot prompts to select one or more languages for study.
5. Bot offers to choose a testing mode:
   - take all tests sequentially;
   - take one specific test;
   - skip and return later.
6. After the tests, the bot offers to set up a schedule:
   - timezone;
   - days of the week;
   - one or more times during the day;
   - enable or postpone reminders.
7. Bot completes onboarding and shows the main menu.

## Main Mode

The user can at any time:

- change the interface language;
- change the list of languages being studied;
- retake a test for any language;
- turn a specific language on or off;
- change the schedule;
- pause reminders;
- resume learning.

## Key UX Rules

- Any scenario must have an explicit exit button to the menu.
- Any long scenario is broken into steps with progress saved.
- Any action must be idempotent.
- Any setting should be editable separately, without full re-onboarding.
