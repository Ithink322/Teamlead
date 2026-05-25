# Jira Project Assistant

Forge-приложение для Jira Cloud: таблица задач проекта, подсветка проблем, исправления через API.

---

## Как запустить приложение (кратко)

В проекте **два разных действия**. Их часто путают:

| Что вы хотите | Что делать |
|---------------|------------|
| **Увидеть интерфейс** (таблица, Fix, Team) | Установить приложение в **Jira Cloud** → раздел ниже **«Запуск в Jira»** |
| **Выполнить требование Docker** из тестового | В репозитории есть `Dockerfile` + `docker-compose.yml` → раздел **«Docker»** |

**Приложение нельзя открыть как обычный сайт** (`npm start` → localhost). Оно живёт **внутри Jira** на странице **Project Assistant**.

```
Ваш ПК                          Jira Cloud (браузер)
─────────                       ────────────────────
npm run build        ──►        forge deploy
forge install        ──►        Проект → Project Assistant  ← здесь UI
```

---

## Запуск в Jira (чтобы посмотреть результат)

### Что понадобится

1. Аккаунт Atlassian — [developer.atlassian.com](https://developer.atlassian.com)
2. Сайт **Jira Cloud** (можно бесплатный developer):  
   [Создать сайт Jira](https://developer.atlassian.com/cloud/jira/platform/getting-started/#step-1--create-a-developer-site)
3. **Node.js 22+** (Forge CLI рекомендует 22 или 24), **npm**
4. **Forge CLI** — один раз: `npm install -g @forge/cli`

### Шаг 1. Зависимости и сборка

PowerShell, папка проекта:

```powershell
cd C:\Users\user\Desktop\program\web_projects\test-exercises\Teamlead

npm install
npm --prefix static/app install
npm run build
```

Без успешного `npm run build` дальше не идите.

### Шаг 2. Вход в Forge

```powershell
forge login
```

В браузере войдите тем же аккаунтом, что и в Jira.

### Шаг 3. Регистрация приложения (только первый раз)

```powershell
forge register
```

В `manifest.yml` появится `app.id`. Повторять не нужно.

### Шаг 4. Публикация на сервер Atlassian

```powershell
npm run build
forge deploy
```

Дождитесь сообщения об успешном деплое. **После каждого изменения UI** снова `npm run build` и `forge deploy`.

> Если вкладка **Project Assistant** в Jira пустая (белый экран) — обычно не был пересобран UI или не сделан deploy. Пересоберите и обновите страницу (Ctrl+F5).

### Шаг 5. Установка на ваш сайт Jira

```powershell
forge install
```

В меню выберите:

- **Jira**
- ваш сайт, например `имя.atlassian.net`

Подтвердите права приложения.

### Шаг 6. Открыть UI в браузере

1. Откройте **https://ваш-сайт.atlassian.net**
2. Зайдите в **конкретный проект** (с задачами)
3. В боковом меню проекта откройте **Project Assistant**

Должны появиться: статистика сверху, таблица задач, вкладки Issues / Team.

**Не видите пункт меню?** — снова `forge install` на тот же сайт, обновите страницу проекта (F5).

### Разработка (после изменений в коде)

```powershell
npm run build
forge tunnel
```

Терминал не закрывать. В Jira обновить страницу **Project Assistant**.  
Остановка: `Ctrl+C`.

---

## Docker (обязательно по тестовому заданию)

В корне репозитория:

- `Dockerfile` — образ Node 20, установка зависимостей, `npm run build`
- `docker-compose.yml` — сервисы `forge-app` и `ui-dev`

Docker **не заменяет** запуск в Jira: он проверяет, что проект **собирается в контейнере**. Интерфейс по-прежнему смотрите через Jira (раздел выше).

### Команды Docker

Сборка проекта в контейнере (основная проверка для тестового):

```powershell
cd C:\Users\user\Desktop\program\web_projects\test-exercises\Teamlead
docker compose run --rm forge-app
```

Успех: в конце выполнится `npm run build` без ошибок.

Локальный dev-сервер React (только UI, **без Jira API** — кнопки Fix не заработают):

```powershell
docker compose up ui-dev
```

Откроется http://localhost:5173 — для полной проверки всё равно нужен Jira + `forge tunnel` или `forge deploy`.

### Если Docker не запускается

Для сдачи тестового достаточно:

1. Файлы `Dockerfile` и `docker-compose.yml` в репозитории ✅  
2. Локальная сборка: `npm run build` ✅  

Ревьюер может собрать образ у себя командой `docker compose run --rm forge-app`.

### Эквивалент без Docker

Та же сборка, что внутри контейнера:

```powershell
npm run build
```

---

## Возможности приложения

- Таблица: Key, Summary, Status, Assignee, Priority, Actions
- **Красная** строка — нет исполнителя
- **Жёлтая** — Low/Lowest + дедлайн в 3 дня
- **Fix** — назначить исполнителя или повысить приоритет
- **Auto-assign unassigned** — массовое назначение
- Вкладка **Team** — участники и нагрузка

Для демо в Jira создайте:

- задачу без **Assignee**
- задачу **Low** + **Due date** через 1–2 дня

---

## Стек

- Atlassian Forge (Custom UI + resolver)
- TypeScript, React, Material UI, Zustand
- Jira REST API v3
- Docker, docker-compose

---

## Частые проблемы

| Проблема | Решение |
|----------|---------|
| Не понимаю, куда заходить | Только Jira → **проект** → **Project Assistant**, не localhost |
| Нет пункта в меню | `forge install`, открыть **проект**, F5 |
| Ошибка `forge deploy` | `npm run build`, затем `forge login` |
| Пустая таблица | Выбрать проект с задачами в dropdown вверху |
| Docker 500 / WSL | См. раздел Docker; для просмотра UI используйте Jira без Docker |

---

## Шпаргалка

**Посмотреть приложение:**

```powershell
npm install
npm --prefix static/app install
npm run build
forge login
forge register
forge deploy
forge install
```

→ Браузер → Jira → проект → **Project Assistant**

**Docker (тестовое):**

```powershell
docker compose run --rm forge-app
```

**Разработка:**

```powershell
npm run build
forge tunnel
```

---

## Технические детали

- Данные: resolver + `api.asUser().requestJira`
- Задачи: Jira v3 search (`summary`, `status`, `assignee`, `priority`, `duedate`)
- Исполнители: `/rest/api/3/user/assignable/search`
- Назначение: `PUT .../issue/{key}/assignee`
- Приоритет: `PUT .../issue/{key}` → `fields.priority.name`
