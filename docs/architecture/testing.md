# Testing Strategy

## Test Levels

### Unit tests

Cover:

- domain logic services;
- mappers;
- level calculation based on tests;
- schedule slot calculation;
- test queue orchestration.

### Integration tests

Cover:

- repositories;
- integration with Prisma;
- integration with Redis/BullMQ;
- Telegram adapters and callback payload mapping.

### E2E tests

Cover:

- application startup;
- health endpoint;
- critical onboarding flows;
- `/start`, `/settings`, `/test` commands.

## Mandatory Rules

- a new use case without a test is not considered complete;
- a bugfix must be accompanied by a regression test;
- flaky tests are not allowed;
- external integrations are mocked or raised in an isolated environment.

## Minimum for Start

- unit test for the health/controller layer;
- e2e test for application startup and `/api/health` response;
- tests are added further along with the modules.
