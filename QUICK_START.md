# Быстрый старт

## Для Firebase (рекомендуется для продакшена)

1. **Установите зависимости для функций:**
   ```bash
   cd functions
   npm install
   cd ..
   ```

2. **Деплой на Firebase:**
   ```bash
   firebase deploy --only functions
   ```

3. **Готово!** Бот будет работать на Firebase и отправлять напоминания автоматически.

## Для локальной разработки (Python)

1. **Создайте виртуальное окружение:**
   ```bash
   python -m venv venv
   ```

2. **Активируйте его:**
   - Windows: `venv\Scripts\activate`
   - Linux/Mac: `source venv/bin/activate`

3. **Установите зависимости:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Запустите бота:**
   ```bash
   python bot.py
   ```

## Что изменилось

✅ Бот теперь работает на Firebase Functions (Node.js)
✅ Добавлено сообщение "Напоминание пить таблетки [название] успешно создано!" при добавлении напоминания
✅ Данные хранятся в Firestore
✅ Автоматическая проверка напоминаний каждую минуту через Cloud Scheduler
✅ Повторные напоминания каждые 5 минут до нажатия "Выпил"

## Структура файлов

- `functions/index.js` - Бот для Firebase (Node.js)
- `bot.py` - Бот для локальной разработки (Python)
- `functions/package.json` - Зависимости Node.js
- `requirements.txt` - Зависимости Python

## Важно

После деплоя на Firebase бот будет работать автоматически. Не нужно запускать `bot.py` локально - используйте Firebase Functions версию.

