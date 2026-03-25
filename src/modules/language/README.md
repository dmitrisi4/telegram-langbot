# Language Module

## Purpose

Module for managing the learning language glossary and user languages.

## Responsibility

- Saving and retrieving the list of available languages.
- Managing user progress in language learning.

## Public API

`LanguageService`:

- `findAllActive()`: list of available languages.
- `addUserLanguage(userId, languageId)`: adding a learning language to a user.

## Dependencies

- `PrismaModule`: access to `languages`, `user_languages` tables.

## Data Schema

- `Language`, `UserLanguage` models.
