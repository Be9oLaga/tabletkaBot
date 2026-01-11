# 🚀 Полная инструкция по деплою

Этот документ описывает, как задеплоить весь проект:
- **Backend (Express)** → Railway
- **Frontend (React)** → Firebase Hosting

---

## 📋 Подготовка

### 1. Убедитесь, что у вас есть:

- ✅ Аккаунт на Railway: https://railway.app
- ✅ Аккаунт на Firebase: https://firebase.google.com
- ✅ Firebase CLI установлен: `npm install -g firebase-tools`
- ✅ Git репозиторий (GitHub/GitLab/Bitbucket)

---

## 🔧 Часть 1: Деплой Backend на Railway

### Шаг 1: Подготовка репозитория

1. Убедитесь, что код backend находится в папке `server/`
2. Убедитесь, что есть файл `server/package.json`
3. Закоммитьте и запушьте изменения:

```bash
git add .
git commit -m "Подготовка к деплою на Railway"
git push
```

### Шаг 2: Создание проекта на Railway

1. Откройте https://railway.app
2. Войдите через GitHub (или другой способ)
3. Нажмите **"New Project"**
4. Выберите **"Deploy from GitHub repo"**
5. Выберите ваш репозиторий
6. Railway автоматически определит проект

### Шаг 3: Настройка деплоя

1. В Railway Dashboard откройте ваш проект
2. Railway должен автоматически определить Node.js проект
3. Если нет, нажмите на проект → **Settings** → **Root Directory** → укажите `server`

### Шаг 4: Настройка переменных окружения (опционально)

По умолчанию сервер использует порт из переменной `PORT` (Railway автоматически устанавливает её).

Если нужно изменить порт:
1. Откройте проект в Railway
2. Перейдите в **Variables**
3. Добавьте переменную:
   - **Key**: `PORT`
   - **Value**: `3001`

### Шаг 5: Проверка деплоя

1. Откройте **Deployments** в Railway
2. Дождитесь успешного деплоя (зеленый статус)
3. Откройте **Settings** → **Networking**
4. Нажмите **Generate Domain** (Railway создаст бесплатный домен)
5. Скопируйте URL (например: `https://your-app.up.railway.app`)

### Шаг 6: Проверка работы backend

Откройте в браузере:
```
https://your-backend-url.up.railway.app/api/health
```

Должен вернуться JSON:
```json
{
  "status": "ok",
  "timestamp": "..."
}
```

---

## 🌐 Часть 2: Деплой Frontend на Firebase

### Шаг 1: Установка Firebase CLI

Если еще не установлен:

```bash
npm install -g firebase-tools
```

### Шаг 2: Вход в Firebase

```bash
firebase login
```

### Шаг 3: Настройка переменных окружения

Создайте файл `.env.production` в корне проекта:

```bash
VITE_API_URL=https://your-backend-url.up.railway.app
```

**Важно:** Замените `your-backend-url.up.railway.app` на реальный URL вашего backend с Railway!

### Шаг 4: Сборка проекта

```bash
npm run build
```

### Шаг 5: Деплой на Firebase Hosting

```bash
npm run deploy
```

Или вручную:

```bash
firebase deploy --only hosting
```

### Шаг 6: Проверка деплоя

После деплоя Firebase покажет URL вашего сайта (например: `https://table-1-1.web.app`)

Откройте URL и проверьте работу приложения.

---

## ✅ Проверка работы

1. **Backend:**
   - Откройте: `https://your-backend-url.up.railway.app/api/health`
   - Должен вернуться `{"status": "ok"}`

2. **Frontend:**
   - Откройте URL Firebase Hosting
   - Попробуйте добавить напоминание
   - Данные должны сохраниться (проверьте в Railway логи)

---

## 🔄 Обновление проекта

### Обновление Backend:

1. Внесите изменения в `server/`
2. Закоммитьте и запушьте:
   ```bash
   git add server/
   git commit -m "Обновление backend"
   git push
   ```
3. Railway автоматически пересоберет и перезапустит backend

### Обновление Frontend:

1. Внесите изменения в `src/`
2. Соберите и задеплойте:
   ```bash
   npm run build
   npm run deploy
   ```

---

## 🐛 Решение проблем

### Backend не запускается на Railway:

1. Проверьте логи в Railway Dashboard
2. Убедитесь, что `server/package.json` существует
3. Убедитесь, что все зависимости указаны в `package.json`
4. Проверьте, что порт настроен правильно (Railway автоматически устанавливает `PORT`)

### Frontend не может подключиться к Backend:

1. Проверьте, что backend запущен (проверьте логи Railway)
2. Убедитесь, что URL в `.env.production` правильный
3. Проверьте, что backend URL доступен (откройте в браузере)
4. Проверьте CORS настройки (должны быть настроены в `server/index.js`)

### Ошибка CORS:

Backend уже настроен с CORS, но если возникают проблемы:
1. Откройте `server/index.js`
2. Убедитесь, что есть `app.use(cors())`
3. Перезадеплойте backend

---

## 📝 Важные замечания

1. **Backend URL меняется?** Railway дает стабильный URL, но если используете бесплатный план, URL может измениться при перезапуске. Для продакшена лучше использовать собственный домен.

2. **Данные хранятся:** Backend хранит данные в файле `data/users.json` на сервере Railway. Данные сохраняются между перезапусками.

3. **Бесплатные лимиты:**
   - Railway: $5 кредитов в месяц (бесплатно)
   - Firebase Hosting: Бесплатно с лимитами

4. **Мониторинг:** Проверяйте логи в Railway Dashboard для отладки проблем.

---

## 🎉 Готово!

Теперь у вас:
- ✅ Backend работает на Railway 24/7
- ✅ Frontend доступен на Firebase Hosting
- ✅ Все автоматически обновляется при пуше в Git

---

**Нужна помощь?** Проверьте логи в Railway и Firebase Console.

