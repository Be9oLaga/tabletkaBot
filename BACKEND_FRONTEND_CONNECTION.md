# 🔗 Подключение Backend к Frontend

Подробная инструкция по подключению backend (Railway) к frontend (Firebase Hosting).

---

## 📋 Что нужно знать

- **Backend URL**: Это URL вашего backend на Railway (например: `https://your-app.up.railway.app`)
- **Frontend**: React приложение, которое будет подключаться к backend через API

---

## 🚂 Шаг 1: Получить URL Backend с Railway

### 1. Откройте Railway Dashboard

Перейдите на https://railway.app и войдите в свой аккаунт.

### 2. Откройте ваш проект

Нажмите на проект с backend сервером.

### 3. Получите URL

1. Перейдите в **Settings** (настройки)
2. Откройте вкладку **Networking** (Сеть)
3. Если домен еще не создан, нажмите **Generate Domain**
4. Скопируйте URL (он будет выглядеть примерно так: `https://your-app-name.up.railway.app`)

**Пример URL:** `https://tablet-reminder-api.up.railway.app`

### 4. Проверьте, что backend работает

Откройте в браузере:
```
https://your-app-name.up.railway.app/api/health
```

Должен вернуться JSON:
```json
{
  "status": "ok",
  "timestamp": "2024-01-01T12:00:00.000Z"
}
```

---

## 🌐 Шаг 2: Настроить Frontend

### Вариант А: Для деплоя на Firebase (Продакшен)

#### 1. Создайте файл `.env.production`

В **корне проекта** (не в папке `server/`, а в главной папке `tabletkaBot/`) создайте файл `.env.production`:

```bash
VITE_API_URL=https://your-app-name.up.railway.app
```

**Важно:** Замените `your-app-name.up.railway.app` на ваш реальный URL с Railway!

**Пример:**
```bash
VITE_API_URL=https://tablet-reminder-api.up.railway.app
```

#### 2. Соберите проект

```bash
npm run build
```

Эта команда соберет проект с использованием переменной `VITE_API_URL` из `.env.production`.

#### 3. Задеплойте на Firebase

```bash
npm run deploy
```

Или:
```bash
firebase deploy --only hosting
```

---

### Вариант Б: Для локальной разработки

#### 1. Создайте файл `.env.local`

В **корне проекта** создайте файл `.env.local`:

```bash
VITE_API_URL=http://localhost:3001
```

Или если хотите подключиться к Railway backend:

```bash
VITE_API_URL=https://your-app-name.up.railway.app
```

#### 2. Запустите frontend

```bash
npm run dev
```

---

## 📝 Структура файлов

```
tabletkaBot/
├── .env.local          # Для локальной разработки (не коммитится)
├── .env.production     # Для продакшена (не коммитится, создайте вручную!)
├── server/             # Backend
│   └── index.js
└── src/
    └── utils/
        └── api.ts      # Использует VITE_API_URL
```

---

## 🔍 Как это работает

### 1. Frontend читает переменную окружения

В файле `src/utils/api.ts` есть строка:

```typescript
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
```

Эта строка:
- Берет значение из `.env.production` (при сборке для продакшена)
- Или из `.env.local` (при локальной разработке)
- Или использует `http://localhost:3001` по умолчанию

### 2. Все API запросы идут на этот URL

Когда вы вызываете функции из `api.ts` (например, `getUserData()`, `saveUserData()`), они автоматически используют правильный URL.

---

## ✅ Проверка подключения

### После деплоя frontend на Firebase:

1. Откройте ваш сайт на Firebase (например: `https://table-1-1.web.app`)
2. Откройте консоль браузера (F12)
3. Перейдите на вкладку **Network** (Сеть)
4. Выполните какое-то действие на сайте (например, выберите город)
5. Должны увидеть запросы к вашему Railway backend:
   - `GET https://your-app.up.railway.app/api/user`
   - `POST https://your-app.up.railway.app/api/user`

### Если запросы идут на localhost:

- Убедитесь, что создали `.env.production`
- Убедитесь, что URL правильный
- Пересоберите проект: `npm run build`
- Задеплойте заново: `npm run deploy`

---

## 🐛 Решение проблем

### Проблема: Frontend не может подключиться к backend

**Ошибка в консоли:** `CORS policy` или `Network Error`

**Решение:**
1. Проверьте, что backend запущен на Railway (проверьте логи)
2. Проверьте URL backend в `.env.production` (должен быть правильный)
3. Убедитесь, что URL начинается с `https://` (не `http://`)
4. Backend уже настроен с CORS, но если проблема остается - проверьте логи Railway

### Проблема: Запросы идут на localhost вместо Railway

**Решение:**
1. Убедитесь, что создали `.env.production` (не `.env.local`!)
2. Проверьте, что URL правильный
3. Удалите папку `dist/` и пересоберите:
   ```bash
   rm -rf dist
   npm run build
   npm run deploy
   ```

### Проблема: 404 ошибка при запросах

**Решение:**
1. Проверьте URL backend - откройте в браузере: `https://your-app.up.railway.app/api/health`
2. Если не работает - проверьте логи Railway
3. Убедитесь, что backend запущен (зеленый статус в Railway)

---

## 📋 Чек-лист

- [ ] Backend задеплоен на Railway
- [ ] Получен URL backend (например: `https://your-app.up.railway.app`)
- [ ] Backend отвечает на `/api/health`
- [ ] Создан файл `.env.production` с правильным URL
- [ ] Проект пересобран (`npm run build`)
- [ ] Frontend задеплоен на Firebase (`npm run deploy`)
- [ ] Запросы в Network идут на Railway URL (не localhost)

---

## 🔄 Обновление URL backend

Если вы изменили URL backend на Railway:

1. Обновите `.env.production`:
   ```bash
   VITE_API_URL=https://новый-url.up.railway.app
   ```

2. Пересоберите и задеплойте:
   ```bash
   npm run build
   npm run deploy
   ```

---

## 💡 Пример полного процесса

```bash
# 1. Получили URL с Railway: https://tablet-api.up.railway.app

# 2. Создали .env.production
echo "VITE_API_URL=https://tablet-api.up.railway.app" > .env.production

# 3. Собрали проект
npm run build

# 4. Задеплоили
npm run deploy

# 5. Проверили в браузере - открыли сайт и проверили Network вкладку
```

---

**Готово!** Теперь frontend подключен к backend на Railway! 🎉

