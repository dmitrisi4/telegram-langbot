# Quality, Linting, and Git Workflow

## Linting and Formatting

Mandatory tools:

- `ESLint` as the primary static analyzer;
- `Prettier` for formatting;
- `lint-staged` to check only changed files in pre-commit.

## Basic Linting Rules

- strict TypeScript (`strict: true`);
- unused imports are prohibited;
- type imports are mandatory where appropriate;
- floating promises are prohibited;
- import sorting is mandatory;
- no warnings allowed in CI;
- linter rules cannot be disabled without a comment and reason.

## Code Rules

- one module corresponds to one domain context;
- business logic must not reside in update handlers;
- DTOs are validated via `ValidationPipe`;
- public functions and methods have an explicit return type;
- all dates are stored in UTC and displayed in the user's timezone;
- no business logic in cron, only orchestration.

## Git hooks

### `pre-commit`

- `lint-staged`
- automatic formatting of markdown, json, and TypeScript

### `pre-push`

- unit tests

This split is faster than running the full test suite on every commit, while maintaining basic discipline.

## Commit policy

- one commit = one logical task;
- do not mix refactoring and features without reason;
- for major changes, architectural documents are updated first;
- after any change affecting behavior, a test is added or updated.
