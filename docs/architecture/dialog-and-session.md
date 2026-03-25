# Диалоги и состояние

## Почему нужен state store

Telegram-бот живет в последовательности коротких сообщений и callback updates. Без внешнего хранилища состояния:

- теряется прогресс длинных сценариев;
- сложно масштабировать приложение на несколько инстансов;
- невозможно безопасно переживать рестарты.

## Подход

- хранить состояние диалога в `Redis` или в БД;
- все шаги оформлять как явные state transitions;
- хранить TTL на незавершенные сценарии;
- давать пользователю кнопку возврата в меню.

## Целевые состояния

- `idle`
- `onboarding.interface-language`
- `onboarding.learning-languages`
- `onboarding.test-mode`
- `onboarding.test-in-progress`
- `onboarding.schedule-timezone`
- `onboarding.schedule-days`
- `onboarding.schedule-times`
- `settings.menu`
- `settings.languages`
- `settings.test`
- `settings.schedule`

## Правила

- Один update изменяет максимум один state transition.
- В каждом state есть owner-handler.
- Любой state умеет корректно обработать `/menu`.
- Telegram payload должен содержать только безопасные идентификаторы, без доверия к произвольному клиентскому вводу.
