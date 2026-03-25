# LangBot

> A Telegram bot for language learning, built with NestJS.

---

## What is it

LangBot is a Telegram bot that helps users learn foreign languages. Upon first launch, the bot:

1. Asks for the interface language.
2. Prompts to select one or more languages for study.
3. Conducts a placement test to determine the level.
4. Sets up a schedule and sends reminders for lessons.

Settings can be changed at any time through the menu.

---

## Tech Stack

| Layer           | Technology                              |
| --------------- | --------------------------------------- |
| Runtime         | Node.js 20 LTS                          |
| Package manager | Bun >= 1.0                              |
| Framework       | NestJS (modular monolith)               |
| Telegram        | Telegraf + nestjs-telegraf              |
| Database        | PostgreSQL + Prisma ORM                 |
| Queues / Cache  | Redis + BullMQ                          |
| i18n            | nestjs-i18n                             |
| Validation      | class-validator + class-transformer     |
| Testing         | Jest + Supertest                        |
| Linting         | ESLint + Prettier + Husky + lint-staged |
| Language        | TypeScript 5                            |

---

## Project Structure

```
src/
├── modules/
│   ├── health/           # Health check endpoint
│   ├── i18n/             # Internationalization (nestjs-i18n)
│   ├── language/         # Learning languages management
│   ├── placement-test/   # Level placement test
│   ├── reminder/         # Reminders
│   ├── schedule/         # Lesson schedule
│   ├── session/          # Dialog state (Redis)
│   ├── settings/         # User settings
│   ├── telegram/         # Telegram update handlers
│   └── user/             # User and onboarding
├── app.module.ts
└── main.ts
docs/
└── architecture/         # Detailed architectural documentation
TASKS/                    # Tasks by domain
```

---

## Environment Variables

Copy `.env.example` to `.env` and fill in the values:

```bash
cp .env.example .env
```

| Variable             | Description                       | Example                                                 |
| -------------------- | --------------------------------- | ------------------------------------------------------- |
| `PORT`               | Service HTTP port                 | `3000`                                                  |
| `NODE_ENV`           | Environment                       | `development`                                           |
| `TELEGRAM_BOT_TOKEN` | Bot token from @BotFather         | `123456:ABC-DEF...`                                     |
| `DATABASE_URL`       | PostgreSQL connection string      | `postgresql://postgres:postgres@localhost:5432/langbot` |
| `REDIS_URL`          | Redis connection string           | `redis://localhost:6379`                                |
| `DEFAULT_TIMEZONE`   | Default timezone for the schedule | `Atlantic/Canary`                                       |

---

## Local Setup

### Requirements

- Node.js `>= 20` (Bun Runtime compatibility)
- Bun `>= 1.0` — see [bun.sh](https://bun.sh)
- PostgreSQL
- Redis

### Installation and Launch

```bash
# Install dependencies
bun install

# Apply Prisma migrations
bunx prisma migrate dev

# Start in development mode (watch)
bun run start:dev
```

---

## Usage (Bot Commands)

After starting the bot and connecting via Telegram, use the following commands:

| Command     | Description                                                                                                          |
| ----------- | -------------------------------------------------------------------------------------------------------------------- |
| `/start`    | Start personal onboarding: select interface language, learning languages, set up schedule, and take placement tests. |
| `/menu`     | Return to the main menu (available after onboarding completion).                                                     |
| `/settings` | Open settings menu: change languages, reconfigure schedule, reset tests, and manage notifications.                   |
| `/schedule` | View current schedule and timezone.                                                                                  |

### Core Scenarios:

1. **Onboarding**: On the first entry, the bot will guide you through a series of steps to set up your profile.
2. **Testing**: If multiple languages are selected, the bot will queue them for placement tests.
3. **Reminders**: The bot automatically calculates the next lesson time according to your schedule and sends a notification.
4. **Settings**: Any parameter (from timezone to languages) can be reconfigured without full re-registration via `/settings`.

---

## Scripts

| Command                | Description                           |
| ---------------------- | ------------------------------------- |
| `bun run start:dev`    | Launch in watch mode (hot reload)     |
| `bun run build`        | Build production bundle               |
| `bun start`            | Start compiled bundle                 |
| `bun run lint`         | ESLint check (0 warnings — hard fail) |
| `bun run format`       | Prettier formatting check             |
| `bun run format:write` | Apply Prettier formatting             |
| `bun run test`         | Unit tests (Jest, runInBand)          |
| `bun run test:cov`     | Unit tests with coverage report       |
| `bun run test:e2e`     | E2E tests                             |

---

## Architecture

Detailed architectural documentation — in [`docs/architecture/`](./docs/architecture/README.md).

Quick navigation:

- [Overview and Principles](./docs/architecture/README.md)
- [User Scenario](./docs/architecture/product-flow.md)
- [Tech Stack](./docs/architecture/tech-stack.md)
- [Modules and Boundaries](./docs/architecture/modules.md)
- [Data Model](./docs/architecture/data-model.md)
- [Dialogs and State](./docs/architecture/dialog-and-session.md)
- [Schedule and Reminders](./docs/architecture/reminders-and-scheduling.md)
- [Quality and Git Workflow](./docs/architecture/quality-standards.md)
- [Testing Strategy](./docs/architecture/testing.md)
- [Roadmap](./docs/architecture/roadmap.md)

---

## Development Rules

Be sure to read [`AGENTS.md`](./AGENTS.md) before making changes. It describes:

- code style and ESLint / Prettier rules;
- commit format (Conventional Commits with branch prefix);
- requirements for tests and JSDoc;
- Definition of Done;
- what is prohibited.

---

## License

UNLICENSED — the project is closed source.

- | ---------------------------------------- |
  | `bun run start:dev` | Запуск в watch-режиме (hot reload) |
  | `bun run build` | Сборка production-бандла |
  | `bun start` | Запуск скомпилированного бандла |
  | `bun run lint` | Проверка ESLint (0 warnings — hard fail) |
  | `bun run format` | Проверка форматирования Prettier |
  | `bun run format:write` | Применить форматирование Prettier |
  | `bun run test` | Unit-тесты (Jest, runInBand) |
  | `bun run test:cov` | Unit-тесты с отчётом покрытия |
  | `bun run test:e2e` | E2E-тесты |

---

## Архитектура

Подробная документация по архитектуре — в [`docs/architecture/`](./docs/architecture/README.md).

Краткая навигация:

- [Обзор и принципы](./docs/architecture/README.md)
- [Пользовательский сценарий](./docs/architecture/product-flow.md)
- [Технологический стек](./docs/architecture/tech-stack.md)
- [Модули и границы](./docs/architecture/modules.md)
- [Модель данных](./docs/architecture/data-model.md)
- [Диалоги и состояние](./docs/architecture/dialog-and-session.md)
- [Расписание и напоминания](./docs/architecture/reminders-and-scheduling.md)
- [Качество и git workflow](./docs/architecture/quality-standards.md)
- [Стратегия тестирования](./docs/architecture/testing.md)
- [План поставки (Roadmap)](./docs/architecture/roadmap.md)

---

## Правила разработки

Обязательно читай [`AGENTS.md`](./AGENTS.md) перед внесением изменений. Там описаны:

- стиль кода и правила ESLint / Prettier;
- формат коммитов (Conventional Commits с префиксом ветки);
- требования к тестам и JSDoc;
- Definition of Done;
- что запрещено.

---

## Лицензия

UNLICENSED — проект является закрытым.
