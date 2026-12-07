# KWON SDR — трекинг заказа

Одна страница, которая показывает статус заказа СДЭК с анимированной машинкой.

## Запуск

Нужен Node.js (18+).

```bash
npm start
```

Открой: http://localhost:3000

## Как это работает

- Фронтенд: `index.html` (одна страница).
- Прокси к API трекинга: `server.mjs` (обходит CORS и отдаёт данные с `https://chingate.store/api/cdek/track/...`).
- Трек-номер захардкожен в `index.html` и `server.mjs`: `10360500034`.

## Фоновые картинки

Положи смешные картинки в папку `images/` и перечисли их в `images/manifest.json`.

Пример:

```json
[
  "images/meme1.jpg",
  "images/meme2.png"
]
```
