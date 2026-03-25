# Health Module

## Purpose

Module for checking system health.

## Responsibility

- Providing API and database status via an HTTP endpoint.

## Public API

`HealthController`:

- `GET /health`: returns status `ok` or `error`.

## Dependencies

- `PrismaModule`: checking DB connection.

## Data Schema

- `HealthResponse`: response structure.
