# 🔧 Backend Server (Express)

Backend API для системы напоминаний о таблетках.

## 🚀 Локальный запуск (для разработки)

### Установка зависимостей

```bash
npm install
```

### Запуск сервера

```bash
npm start
```

Сервер запустится на `http://localhost:3001`

### Режим разработки (с автоперезагрузкой)

```bash
npm run dev
```

## 🚂 Деплой на Railway

Смотрите подробную инструкцию в `../DEPLOY_GUIDE.md`

Кратко:
1. Создайте проект на Railway
2. Подключите GitHub репозиторий
3. Укажите Root Directory: `server`
4. Railway автоматически задеплоит

## 📁 Структура данных

Данные хранятся в файле `../data/users.json` (относительно папки server).

Структура:
```json
{
  "userId1": {
    "userId": "userId1",
    "city": { "name": "Москва", "timezone": "Europe/Moscow" },
    "medications": [
      {
        "id": "medId1",
        "name": "Витамин D",
        "time": "09:00",
        "scheduleType": "everyDay",
        "customDays": []
      }
    ],
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

## 🔌 API Endpoints

### GET /api/user
Получить данные текущего пользователя

**Headers:**
- `X-User-Id`: ID пользователя (опционально, генерируется автоматически)

### POST /api/user
Сохранить данные пользователя

**Body:**
```json
{
  "city": { "name": "Москва", "timezone": "Europe/Moscow" },
  "medications": [...]
}
```

### GET /api/user/medications
Получить все напоминания пользователя

### POST /api/user/medications
Добавить напоминание

**Body:**
```json
{
  "name": "Витамин D",
  "time": "09:00",
  "scheduleType": "everyDay",
  "customDays": []
}
```

### DELETE /api/user/medications/:id
Удалить напоминание

### GET /api/health
Проверка работоспособности сервера

## ⚙️ Настройки

Порт сервера можно изменить через переменную окружения:

```bash
PORT=3002 npm start
```

По умолчанию: `3001`

## 🔒 Безопасность

- Каждый пользователь идентифицируется по заголовку `X-User-Id`
- Если заголовок не указан, генерируется новый UUID
- UUID сохраняется в localStorage браузера

## 📝 Логи

Все ошибки выводятся в консоль. Для продакшена рекомендуется использовать логирование (например, Winston или Morgan).

