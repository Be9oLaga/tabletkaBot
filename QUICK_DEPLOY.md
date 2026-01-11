# ⚡ Быстрый деплой

## 📦 Структура деплоя

- **Backend (Express)** → Railway
- **Frontend (React)** → Firebase Hosting

---

## 🚀 Backend на Railway

### 1. Создайте проект на Railway

1. Откройте https://railway.app
2. Войдите через GitHub
3. **New Project** → **Deploy from GitHub repo**
4. Выберите ваш репозиторий
5. Railway автоматически определит проект

### 2. Настройте Root Directory (если нужно)

1. Откройте проект в Railway
2. **Settings** → **Root Directory**
3. Укажите: `server`

### 3. Получите URL backend

1. **Settings** → **Networking**
2. **Generate Domain**
3. Скопируйте URL (например: `https://your-app.up.railway.app`)

---

## 🌐 Frontend на Firebase

### 1. Создайте `.env.production`

В корне проекта создайте файл `.env.production`:

```bash
VITE_API_URL=https://your-app.up.railway.app
```

**Замените на ваш реальный URL с Railway!**

### 2. Соберите и задеплойте

```bash
npm run build
npm run deploy
```

### 3. Готово!

Frontend будет доступен на Firebase Hosting URL.

---

## ✅ Проверка

1. Backend: `https://your-backend.up.railway.app/api/health`
2. Frontend: Откройте URL от Firebase

---

**Подробная инструкция:** `DEPLOY_GUIDE.md`
