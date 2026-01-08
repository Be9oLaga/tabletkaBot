# Инструкция по деплою бота на Firebase

## 1. Установка Firebase CLI

```bash
npm install -g firebase-tools
```

## 2. Вход в Firebase

```bash
firebase login
```

## 3. Инициализация проекта (если еще не сделано)

```bash
firebase init functions
```

Выберите:
- Использовать существующий проект
- JavaScript
- ESLint (опционально)
- Установить зависимости сейчас

## 4. Установка зависимостей для функций

```bash
cd functions
npm install
cd ..
```

## 5. Деплой функций и правил Firestore

```bash
# Деплой функций
firebase deploy --only functions

# Деплой правил Firestore
firebase deploy --only firestore:rules

# Или все вместе
firebase deploy
```

## 6. Настройка планировщика

После деплоя Firebase автоматически создаст Cloud Scheduler для функции `checkReminders`, которая будет запускаться каждую минуту.

## 7. Проверка работы

1. Откройте мини-приложение через Telegram бота
2. Настройте напоминания
3. Отправьте данные боту
4. Дождитесь времени напоминания

## Важные замечания

- Бот должен работать в режиме polling (уже настроено в коде)
- Данные хранятся в Firestore
- Напоминания проверяются каждую минуту через Cloud Scheduler
- Повторные напоминания отправляются каждые 5 минут до нажатия "Выпил"

## Структура проекта

```
.
├── functions/
│   ├── index.js          # Код бота для Firebase Functions
│   ├── package.json      # Зависимости Node.js
│   └── .gitignore
├── firebase.json         # Конфигурация Firebase
├── bot.py               # Локальная версия бота (для разработки)
└── requirements.txt     # Python зависимости (для локальной версии)
```

## Локальная разработка

Для локальной разработки используйте `bot.py`:

```bash
# Создайте виртуальное окружение
python -m venv venv

# Активируйте его
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# Установите зависимости
pip install -r requirements.txt

# Запустите бота
python bot.py
```

## Проблемы и решения

### Бот не отправляет напоминания

1. Проверьте логи: `firebase functions:log`
2. Убедитесь, что функция `checkReminders` запускается
3. Проверьте, что данные сохраняются в Firestore
4. Убедитесь, что время указано правильно (формат HH:MM)

### Ошибки при деплое

1. Проверьте, что все зависимости установлены
2. Убедитесь, что Firebase CLI обновлен: `npm install -g firebase-tools@latest`
3. Проверьте квоты Firebase (бесплатный план имеет ограничения)

