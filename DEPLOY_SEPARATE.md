# 📦 Инструкция по раздельному деплою

Этот документ описывает, как задеплоить **бот на Railway**, а **сайт на Firebase**.

## 🎯 Структура деплоя

- **Бот (Python)** → Railway
- **Сайт (React)** → Firebase Hosting

---

## 🤖 Часть 1: Деплой бота на Railway

### Шаг 1: Подготовка

1. Убедитесь, что файл `bot.py` использует переменные окружения:

```python
BOT_TOKEN = os.getenv('BOT_TOKEN', 'ваш_токен')
```

✅ Это уже настроено в вашем проекте!

### Шаг 2: Создание проекта на Railway

1. Перейдите на https://railway.app
2. Войдите через GitHub
3. Нажмите **"New Project"**
4. Выберите **"Deploy from GitHub repo"**
5. Выберите ваш репозиторий
6. Railway автоматически определит Python проект

### Шаг 3: Настройка переменных окружения

1. В Railway Dashboard откройте ваш проект
2. Перейдите в **"Variables"**
3. Добавьте переменную:
   - **Key**: `BOT_TOKEN`
   - **Value**: ваш токен бота (например: `8495674019:AAEzedXmVm20vceCJkRvNSzeGc_NsdtBoLQ`)

### Шаг 4: Проверка настроек деплоя

Railway автоматически:
- ✅ Использует `requirements.txt` для установки зависимостей
- ✅ Использует `Procfile` или `railway.json` для запуска
- ✅ Игнорирует файлы из `.railwayignore`

### Шаг 5: Проверка работы

1. Откройте логи в Railway Dashboard
2. Вы должны увидеть: `Бот запущен!`
3. Проверьте статус (должен быть зеленый)
4. Отправьте `/start` боту в Telegram

---

## 🌐 Часть 2: Деплой сайта на Firebase

### Шаг 1: Установка Firebase CLI

```bash
npm install -g firebase-tools
```

### Шаг 2: Вход в Firebase

```bash
firebase login
```

### Шаг 3: Проверка конфигурации

Убедитесь, что файл `.firebaserc` содержит ваш проект:

```json
{
  "projects": {
    "default": "table-1-1"
  }
}
```

✅ У вас уже настроено!

### Шаг 4: Сборка React приложения

```bash
# Установите зависимости (если еще не установлены)
npm install

# Соберите проект
npm run build
```

Это создаст папку `dist/` с готовым сайтом.

### Шаг 5: Деплой на Firebase Hosting

```bash
# Деплой только хостинга
firebase deploy --only hosting
```

Или деплой всего (хостинг + функции + правила):

```bash
firebase deploy
```

### Шаг 6: Проверка работы

1. После деплоя Firebase покажет URL вашего сайта
2. Обычно это: `https://table-1-1.web.app` или `https://table-1-1.firebaseapp.com`
3. Откройте URL в браузере и проверьте работу

---

## 🔄 Обновление проекта

### Обновление бота:

1. Внесите изменения в `bot.py`
2. Сделайте commit и push:
   ```bash
   git add bot.py
   git commit -m "Обновление бота"
   git push
   ```
3. Railway автоматически пересоберет и перезапустит бота

### Обновление сайта:

1. Внесите изменения в `src/`
2. Соберите проект:
   ```bash
   npm run build
   ```
3. Задеплойте на Firebase:
   ```bash
   firebase deploy --only hosting
   ```

---

## 📁 Структура файлов для деплоя

```
tabletkaBot/
├── bot.py                    # ✅ Деплоится на Railway
├── bot_firestore.py          # (альтернативная версия)
├── requirements.txt          # ✅ Используется Railway
├── Procfile                  # ✅ Используется Railway
├── railway.json              # ✅ Используется Railway
├── .railwayignore            # ✅ Исключает файлы сайта
│
├── src/                      # ✅ Собирается и деплоится на Firebase
├── dist/                     # ✅ Деплоится на Firebase (после сборки)
├── package.json              # ✅ Используется для сборки сайта
├── vite.config.ts            # ✅ Используется для сборки сайта
├── firebase.json             # ✅ Конфигурация Firebase
├── .firebaserc               # ✅ Проект Firebase
└── firestore.rules           # ✅ Правила Firestore
```

---

## ⚙️ Важные замечания

### Для Railway (бот):

- `.railwayignore` автоматически исключает файлы сайта
- Railway деплоит только файлы бота (Python)
- Не нужно собирать сайт для деплоя бота
- Бот работает 24/7 после деплоя

### Для Firebase (сайт):

- Нужно собрать сайт (`npm run build`) перед деплоем
- `firebase.json` настроен на деплой из папки `dist/`
- Сайт доступен сразу после деплоя
- Автоматический деплой можно настроить через GitHub Actions

---

## 🐛 Решение проблем

### Бот не запускается на Railway:

1. Проверьте логи в Railway Dashboard
2. Убедитесь, что `BOT_TOKEN` установлен в переменных окружения
3. Проверьте, что `bot.py` находится в корне проекта
4. Убедитесь, что `requirements.txt` содержит все зависимости

### Сайт не деплоится на Firebase:

1. Убедитесь, что вы залогинены: `firebase login`
2. Проверьте проект: `firebase projects:list`
3. Убедитесь, что папка `dist/` существует после сборки
4. Проверьте `firebase.json` - путь должен быть `"public": "dist"`

### Сайт не обновляется:

1. Соберите проект заново: `npm run build`
2. Убедитесь, что изменения попали в `dist/`
3. Задеплойте: `firebase deploy --only hosting`
4. Очистите кэш браузера (Ctrl+F5)

---

## 📝 Автоматизация (опционально)

### Автоматический деплой сайта через GitHub Actions:

Создайте файл `.github/workflows/deploy-firebase.yml`:

```yaml
name: Deploy to Firebase

on:
  push:
    branches: [ main ]
    paths:
      - 'src/**'
      - 'package.json'
      - 'vite.config.ts'

jobs:
  build_and_deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '18'
      - run: npm install
      - run: npm run build
      - uses: FirebaseExtended/action-hosting-deploy@v0
        with:
          repoToken: '${{ secrets.GITHUB_TOKEN }}'
          firebaseServiceAccount: '${{ secrets.FIREBASE_SERVICE_ACCOUNT }}'
          channelId: live
          projectId: table-1-1
```

---

## 📱 Настройка мини-приложения в Telegram

После деплоя сайта на Firebase нужно настроить URL мини-приложения:

1. Откройте [@BotFather](https://t.me/BotFather) в Telegram
2. Отправьте команду `/mybots`
3. Выберите вашего бота
4. Выберите **"Bot Settings"** → **"Menu Button"**
5. Выберите **"Configure menu button"** или **"Set up Mini App"**
6. Введите URL вашего сайта (например: `https://table-1-1.web.app`)
7. Сохраните изменения

Теперь в вашем боте появится кнопка меню, которая откроет мини-приложение!

---

## ✅ Чек-лист деплоя

### Бот на Railway:
- [ ] Репозиторий подключен к Railway
- [ ] Переменная `BOT_TOKEN` добавлена
- [ ] Бот запущен (зеленый статус)
- [ ] Логи показывают "Бот запущен!"
- [ ] Бот отвечает на `/start`

### Сайт на Firebase:
- [ ] Firebase CLI установлен
- [ ] Выполнен `firebase login`
- [ ] Проект собран (`npm run build`)
- [ ] Папка `dist/` создана
- [ ] Деплой выполнен (`firebase deploy --only hosting`)
- [ ] Сайт доступен по URL
- [ ] URL мини-приложения настроен в BotFather
- [ ] Мини-приложение открывается в Telegram

---

## 🎉 Готово!

Теперь у вас:
- ✅ Бот работает на Railway 24/7
- ✅ Сайт доступен на Firebase Hosting
- ✅ Все работает независимо друг от друга

При обновлении кода:
- **Бот**: просто сделайте `git push` → Railway автоматически обновит
- **Сайт**: соберите (`npm run build`) и задеплойте (`firebase deploy --only hosting`)

