# Кимон — фронтенд

React + JavaScript (Vite), запросы к API через axios, маршрутизация — react-router.

## Запуск

```bash
npm install
cp .env.example .env     # VITE_API_URL — адрес Kimon API (по умолчанию http://localhost:3000)
npm run dev              # http://localhost:5173
npm run build            # production-сборка в dist/
```

API должен быть запущен (`docker compose up --build` в проекте KimonAPI). CORS на стороне API уже включён.

## Docker

```bash
cp .env.example .env     # VITE_API_URL, WEB_PORT
docker compose up --build   # http://localhost:5173
```

- Образ `kimon-front`: сборка Vite (Node 22), затем раздача статики через nginx; неизвестные пути отдают `index.html`, поэтому ссылки вида `/games/3` работают после перезагрузки.
- `VITE_API_URL` вшивается в сборку, это адрес API **для браузера** (не имя сервиса в сети Docker). По умолчанию `http://localhost:3000` — API из проекта KimonAPI публикует этот порт на хосте. Сменили адрес — пересоберите образ (`--build`).
- API нужно запустить отдельно (`docker compose up --build` в KimonAPI).

## Страницы

| Адрес | Страница | Стили |
|---|---|---|
| `/auth` | Вход и регистрация | `pages/AuthPage.css` |
| `/games` | Список настолок: поиск, сортировка, пагинация | `pages/GamesPage.css` |
| `/games/:id` | Игра: подробности, добавление в свою коллекцию | `pages/GamePage.css` |
| `/profile`, `/users/:id` | Свой профиль (с созданием коллекций) и чужой | `pages/ProfilePage.css` |
| `/collections` | Публичные коллекции: поиск, сортировка, пагинация | `pages/CollectionsPage.css` |
| `/collections/:id` | Коллекция: игры, оценки, статусы; правка и удаление для владельца и admin | `pages/CollectionPage.css` |

Общие стили — `src/styles/common.css`.

## Устройство

- `src/api/client.js` — экземпляр axios: подставляет Bearer-токен; при 401 один раз обновляет токены через `/auth/refresh` и повторяет запрос, при неудаче разлогинивает.
- `src/api/endpoints.js` — функции для всех ручек API.
- `src/context/AuthContext.jsx` — текущий пользователь, вход, регистрация, выход (токены в localStorage).
- Параметры списков (`filter`, `sort`, `page`) хранятся в адресной строке, поэтому ссылками и кнопкой «Назад» можно пользоваться.

## Ограничение

В API нет ручки «коллекции пользователя», поэтому профиль и форма «Добавить в коллекцию» получают их, перебирая страницы публичного списка и отбирая нужного владельца (`collectionsApi.listByUser`). При большом числе коллекций это станет медленным — тогда стоит добавить в API `GET /users/:id/collections`.
