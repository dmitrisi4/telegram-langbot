# LangBot Architecture

## Goal

Build a Telegram bot on NestJS for language learning that:

- asks for the interface language upon first entry;
- allows selecting one or more languages for study;
- conducts a placement test for the selected languages;
- allows taking all tests sequentially or just a portion;
- provides the ability to change settings at any time;
- sends lesson reminders on selected days and times.

## Architectural Style

- `Modular monolith` on `NestJS`.
- Telegram layer is separated from business logic.
- Dialog state is stored outside of process memory.
- Mailings and reminders work through a background task queue.
- All external integrations are isolated in infrastructure modules.

## Key Decisions

- A single backend service for API, Telegram update handlers, and orchestration.
- A separate worker process for background tasks and reminders.
- `PostgreSQL` for business data.
- `Redis + BullMQ` for queues and temporary state.
- Clear separation between `interface_language` and `learning_languages`.

## MVP Boundaries

Included in MVP:

- onboarding via Telegram;
- learning language selection;
- placement test;
- level saving for each language;
- schedule configuration;
- scheduled reminders;
- reconfiguration via menu.

Not included in MVP:

- separate web panel;
- AI content generation;
- voice / speech functions;
- complex gamification.

## Navigation

- [User Scenario](./product-flow.md)
- [Tech Stack](./tech-stack.md)
- [Modules and Boundaries](./modules.md)
- [Data Model](./data-model.md)
- [Dialogs and State](./dialog-and-session.md)
- [Schedule and Reminders](./reminders-and-scheduling.md)
- [Quality, Linting, and Git Workflow](./quality-standards.md)
- [Testing Strategy](./testing.md)
- [Roadmap](./roadmap.md)
