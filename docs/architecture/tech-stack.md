# Tech Stack

## Core Stack

- `Node.js 20 LTS`
- `npm 10`
- `TypeScript 5`
- `NestJS 11`

## Telegram

- `telegraf` as the low-level Telegram SDK
- `nestjs-telegraf` as the Nest integration

Reason:

- Nest gets a familiar DI model and modularity;
- Telegraf is well-suited for inline buttons, callback flow, and middleware.

## Data

- `PostgreSQL 16` for the main DB
- `Prisma` as the ORM and migration schema

Reason:

- strict data schema;
- convenient migrations;
- good TypeScript typing;
- transparent work with relationships between users, languages, tests, and schedules.

## Background Tasks

- `Redis 7`
- `BullMQ`

Reason:

- reliable reminder scheduling;
- retry and dead-letter scenarios;
- separate worker processes;
- simple control of re-sending.

## Validation and Configuration

- `@nestjs/config`
- `class-validator`
- `class-transformer`

Reason:

- DTO validation via `ValidationPipe`;
- centralized work with env variables;
- consistent input data typing.

## Quality

- `ESLint`
- `Prettier`
- `Husky`
- `lint-staged`

## Testing

- `Jest`
- `Supertest`
- unit tests for domain/service logic
- e2e tests for HTTP and Telegram entrypoints

## What we are not taking at the start

- microservices;
- event bus outside of queues;
- MongoDB;
- cron for each user;
- heavy admin panel until a real operational request appears.
