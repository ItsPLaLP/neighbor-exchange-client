# Neighbor Exchange Client

Веб-интерфейс сервиса обмена вещами между соседями. Клиент написан на обычном JavaScript и Vite и работает с Neighbor Exchange API.

## Запуск локально (Windows PowerShell)

Требуется Node.js 22.12 или новее.

```powershell
npm install
npm run dev
```

Откройте адрес, который покажет Vite (обычно http://localhost:5173). По умолчанию клиент обращается к API по адресу `http://127.0.0.1:8000`.

## Запуск сервера

В отдельном терминале запустите опубликованный Docker-образ:

```powershell
docker pull ghcr.io/itsplalp/neighbor-exchange-server:latest
docker run --rm -p 8000:8000 ghcr.io/itsplalp/neighbor-exchange-server:latest
```

Затем откройте Swagger UI сервера: http://127.0.0.1:8000/docs. Клиент и API должны быть запущены одновременно. Адрес API можно изменить в интерфейсе; он сохраняется в `localStorage` браузера.

## Функции интерфейса

- Просмотр объявлений и поиск по названию/описанию.
- Фильтрация по категории и статусу.
- Создание, редактирование и удаление объявлений.
- Отправка заявок на обмен, принятие и отклонение заявок.
- Завершение согласованного обмена.
- Настройка адреса сервера с сохранением в `localStorage`.

Учебный проект не содержит авторизации: API не различает владельцев и посетителей. Не используйте его для реальных персональных данных.

## Проверки и сборка

```powershell
npm install
# npm install создаёт package-lock.json; добавьте его в Git
npm test
npm run lint
npm run build
```

## GitHub Pages

После загрузки в репозиторий `ItsPLaLP/neighbor-exchange-client` workflow `pages.yml` соберёт и опубликует сайт по адресу:

`https://itsplalp.github.io/neighbor-exchange-client/`

Workflow `ci.yml` запускает отдельные проверки Tests и ESLint на Pull Request и при push в `main`.

В настройках репозитория откройте **Settings → Pages** и установите **Source: GitHub Actions**.
