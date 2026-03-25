# AGENTS

## Purpose

This file defines the rules for coding agents working with the LangBot repository.

## Product Context

- This is a Telegram bot for language learning.
- The bot runs on `NestJS` as a `modular monolith`.
- Main domains: user, interface language, learning languages, placement test, schedule, reminders, dialog sessions.

## Mandatory Stack

- `Node.js 20 LTS` (runtime, Bun-compatible)
- `Bun` (package manager & script runner)
- `TypeScript`
- `NestJS`
- `PostgreSQL + Prisma`
- `Redis + BullMQ`
- `telegraf + nestjs-telegraf`
- `Jest + Supertest`
- `ESLint + Prettier + Husky + lint-staged`

---

## Code Style

### General Requirements

- Use **tabs** for indentation (tab width = 1, as per project settings).
- Use **`type`** instead of `interface`; component props are called `PropsType`.
- Path aliases (`@module/...`) are mandatory in imports — direct relative paths like `../../` are forbidden outside the current module.
- No default exports anywhere in TypeScript code (`import/no-default-export: error`).
- Imports are auto-sorted (`simple-import-sort`) — the agent must follow this order and not rearrange manually.
- Unused imports are prohibited (`unused-imports/no-unused-imports: error`).
- Type-only imports are written via `import type { … }` or `import { type … }` (`@typescript-eslint/consistent-type-imports: error`).

### Prettier (Formatting)

Configuration file: [`prettier.config.cjs`](prettier.config.cjs)

| Parameter       | Value   |
| --------------- | ------- |
| `printWidth`    | `100`   |
| `semi`          | `true`  |
| `singleQuote`   | `true`  |
| `trailingComma` | `'all'` |

- Formatting is checked via `bun run format` (check only).
- Apply formatting: `bun run format:write`.
- `lint-staged` automatically applies Prettier to staged files before commit.

### ESLint (Static Analysis)

Configuration file: [`eslint.config.mjs`](eslint.config.mjs)

Active rules for `*.ts`:

| Rule                                               | Level   | Explanation                                                         |
| -------------------------------------------------- | ------- | ------------------------------------------------------------------- |
| `@typescript-eslint/explicit-function-return-type` | `error` | Explicit return type is **mandatory** for all functions and methods |
| `@typescript-eslint/no-floating-promises`          | `error` | All promises must be `await`-ed or handled via `.catch()`           |
| `@typescript-eslint/no-misused-promises`           | `error` | Promises are not passed where `void` is expected (except arguments) |
| `@typescript-eslint/consistent-type-imports`       | `error` | Type import via `inline-type-imports`                               |
| `@typescript-eslint/no-unused-vars`                | `off`   | Covered by `unused-imports`                                         |
| `import/no-default-export`                         | `error` | Default export is forbidden                                         |
| `simple-import-sort/imports`                       | `error` | Imports are auto-sorted                                             |
| `simple-import-sort/exports`                       | `error` | Exports are auto-sorted                                             |
| `unused-imports/no-unused-imports`                 | `error` | Unused imports are prohibited                                       |

Exceptions:

- In `*.spec.ts` / `*.e2e-spec.ts`, the `explicit-function-return-type` rule is disabled.
- In JS files (`*.js`, `*.cjs`, `*.mjs`), `console` is allowed.

Check command: `bun run lint` (`eslint . --max-warnings=0`).  
**Zero warnings allowed** — any warning blocks the commit via `lint-staged`.

---

## Commit Rules

Commit format: `<branch-name>: <type>(<scope>): <short description>`

Example:

```
feat/user-onboarding: feat(user): add placement test flow
```

**Conventional Commits** (mandatory):

| Type       | When to use                         |
| ---------- | ----------------------------------- |
| `feat`     | New functionality                   |
| `fix`      | Bug fix                             |
| `refactor` | Refactoring without behavior change |
| `test`     | Adding / editing tests              |
| `docs`     | Documentation                       |
| `chore`    | Build, dependencies, configuration  |
| `perf`     | Performance improvement             |
| `ci`       | CI/CD changes                       |

Rules:

- Branch name is a **mandatory prefix** of the commit message.
- `scope` — name of the NestJS module or domain (e.g., `user`, `schedule`, `reminder`).
- Description — lowercase, no period at the end, in English.
- One commit = one technical task. Mixing feature + cleanup is forbidden without explicit explanation.
- Commit message must not exceed 72 characters in the first line (excluding branch prefix).

---

## Testing Rules

- Every new use case (service, handler, utility) **must** be accompanied by a unit test (`*.spec.ts`).
- New HTTP / Telegram entrypoints must be covered by e2e tests (`*.e2e-spec.ts`).
- Tests run with the `--runInBand` flag (sequentially) for DB stability.
- Commands:
  - `bun run test` — unit tests
  - `bun run test:cov` — with coverage report
  - `bun run test:e2e` — e2e tests
- Mocks for external dependencies (Prisma, Redis, Telegraf) are placed in `__mocks__` or `test/helpers`.
- Tests check **behavior**, not implementation — do not mock private methods unless absolutely necessary.
- Tests must not depend on execution order and must not leave side effects (cleanup in `afterEach`/`afterAll`).
- In tests, `explicit-function-return-type` is disabled — types are inferred automatically.

---

## JSDoc and Commenting

- **JSDoc is mandatory** for all public methods, services, DTOs, and utilities:
  ```ts
  /**
   * Finds an active session for the given user.
   *
   * @param userId - Telegram user ID
   * @returns Active session or null if none exists
   * @throws {NotFoundException} if the user record is missing
   */
  async findActiveSession(userId: number): Promise<Session | null> { … }
  ```
- Minimal JSDoc includes: brief description + `@param` + `@returns`; for errors — `@throws`.
- Complex algorithms, non-trivial conditions, and non-obvious workarounds must be accompanied by an inline `//` comment explaining **why**, not **what**.
- `// TODO:` and `// FIXME:` comments are allowed but must contain a link to a task or a brief explanation.
- Commented-out code without explanation is forbidden; delete it or format it as an explicit TODO.
- Comments are written in **English**.

---

## Module READMEs

Every NestJS module in `src/` **must** contain a `README.md` with the following structure:

```md
# <Module Name>

Краткое описание — что делает модуль, какой домен покрывает.

## Ответственность

- Что входит в зону ответственности модуля.
- Что явно НЕ входит (границы).

## Публичное API

Список экспортируемых сервисов / провайдеров с кратким описанием.

## Зависимости

Другие модули, которые импортируются (и почему).

## Схема данных

Ссылки на модели Prisma или DTO, которые использует модуль.

## Команды

(если есть специфические bun-скрипты для модуля)
```

- README обновляется при изменении структуры модуля, публичного API или зависимостей.
- Создание нового модуля без README не проходит Definition of Done.

---

## Инженерные правила

- Сначала обновляй архитектурные документы, если меняется структура или доменные границы.
- Не размещай бизнес-логику в Telegram handlers.
- Не смешивай `interface_language` и `learning_languages`.
- Не храни stateful flow только в памяти процесса.
- Для любых пользовательских сценариев сохраняй возможность безопасно продолжить диалог после рестарта.
- Все асинхронные операции должны быть обработаны без `floating promises`.
- Любые публичные методы и функции должны иметь явный return type.
- Валидация входных DTO обязательна.
- Нельзя отключать линтер или тесты, чтобы "протащить" изменение.

## Правила изменений

- Одно изменение должно решать одну техническую задачу.
- Любой новый use case должен сопровождаться тестом.
- Любая правка расписания должна учитывать таймзоны и идемпотентность jobs.
- Любая правка placement tests должна учитывать несколько языков у одного пользователя.
- Любые callback payload должны быть короткими, предсказуемыми и валидируемыми.
- **ОБЯЗАТЕЛЬНО:** Агент обязан физически отмечать чекбоксы `[x]` в markdown-файлах задач в папке `TASKS/` (а також у власному `task.md`) по мірі виконання пунктів.

## Definition of Done

Изменение считается завершенным, если:

- обновлен код и документация, если это нужно;
- `bun run lint` проходит;
- `bun run test` проходит;
- `bun run test:e2e` проходит для затронутых entrypoints;
- у нового модуля есть `README.md`;
- hooks не требуют ручного обхода.

## Запрещено

- прямой доступ к Telegram API из domain logic;
- скрытые side effects в конструкторах;
- in-memory cron как единственный механизм напоминаний;
- неявные изменения схемы данных без документации;
- смешивание feature work и cleanup без явного объяснения;
- default export в TypeScript-файлах;
- закомментированный код без пояснения;
- `eslint-disable` / `@ts-ignore` без комментария с объяснением и ссылкой на задачу.
