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

Brief description — what the module does, which domain it covers.

## Responsibility

- What is included in the module's area of responsibility.
- What is explicitly NOT included (boundaries).

## Public API

List of exported services / providers with brief descriptions.

## Dependencies

Other modules that are imported (and why).

## Data Schema

Links to Prisma models or DTOs that the module uses.

## Commands

(if there are specific bun scripts for the module)
```

- README is updated when the module structure, public API, or dependencies change.
- Creating a new module without a README does not pass the Definition of Done.

---

## Engineering Rules

- Update architectural documents first if the structure or domain boundaries change.
- Do not place business logic in Telegram handlers.
- Do not mix `interface_language` and `learning_languages`.
- Do not store stateful flow only in process memory.
- For any user scenarios, maintain the ability to safely continue the dialog after a restart.
- All asynchronous operations must be handled without floating promises.
- All public methods and functions must have an explicit return type.
- Validation of input DTOs is mandatory.
- Do not disable the linter or tests to "push" a change through.

## Rules for Changes

- One change should solve one technical task.
- Any new use case must be accompanied by a test.
- Any schedule adjustment must account for time zones and job idempotency.
- Any placement test adjustment must account for multiple languages per user.
- Any callback payload must be short, predictable, and validatable.
- **MANDATORY:** The agent is physically required to mark checkboxes `[x]` in the task markdown files in the `TASKS/` folder (as well as in their own `task.md`) as items are completed.

## Definition of Done

A change is considered complete if:

- code and documentation are updated, if necessary;
- `bun run lint` passes;
- `bun run test` passes;
- `bun run test:e2e` passes for the affected entrypoints;
- the new module has a `README.md`;
- hooks do not require manual bypass.

## Prohibited

- direct access to the Telegram API from domain logic;
- hidden side effects in constructors;
- in-memory cron as the only reminder mechanism;
- implicit data schema changes without documentation;
- mixing feature work and cleanup without an explicit explanation;
- default export in TypeScript files;
- commented-out code without an explanation;
- `eslint-disable` / `@ts-ignore` without a comment explaining the reason and a link to the task.
