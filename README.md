# Jira Project Assistant

## Требования

- Node.js 22+
- npm
- [Forge CLI](https://developer.atlassian.com/platform/forge/getting-started/): `npm install -g @forge/cli`
- Аккаунт Atlassian и сайт Jira Cloud (`ваш-сайт.atlassian.net`)

## Установка

```powershell
npm install
npm --prefix static/app install
npm run build
```

## Запуск в Jira

```powershell
forge login
forge register
forge deploy
forge install
```

При `forge install` выберите **Jira** и URL сайта в формате `имя.atlassian.net` (без `https://`).

Откройте в браузере: **проект** → **Project Assistant**.

После изменений в коде:

```powershell
npm run build
forge deploy
```

## Разработка

```powershell
npm run build
forge tunnel
```

## Docker

```powershell
docker compose run --rm forge-app
```
