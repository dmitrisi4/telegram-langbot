# User Module

## Purpose

Module for managing user profiles and their activity.

## Responsibility

- Registering new users.
- Saving XP and levels.
- Providing basic profile information.

## Public API

`UserService`:

- `findOrCreate(telegramId, data)`: sign in.
- `findById(id)`: lookup by internal ID.
- `incrementExperience(userId, amount)`: awarding experience.

## Dependencies

- `PrismaModule`: access to the `users` table.

## Data Schema

- `User` model.
