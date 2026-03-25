# Admin Module

## Purpose

Module for system administration: managing users, languages, and viewing statistics.

## Responsibility

- Deactivating users from the system.
- Managing learning language activity.
- Collecting and outputting aggregated statistics.

## Public API

`AdminService`:

- `deactivateUser(userId)`: deactivates a user.
- `toggleLanguage(languageId, isActive)`: changes language status.
- `getStats()`: retrieves statistics.

## Dependencies

- `PrismaModule`: database access.

## Data Schema

- `User`, `Language`, `DialogSession`, `DialogMessage` models.
