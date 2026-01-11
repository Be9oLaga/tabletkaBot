# 🔧 Исправление ошибки Railway "Text file busy"

## Проблема

Railway выдает ошибку при деплое:
```
Error: [Errno 26] Text file busy: '/opt/venv/bin/python'
```

## Решение

Я создал **два варианта решения**:

### Вариант 1: Dockerfile (Рекомендуется) ✅

Railway теперь настроен на использование Dockerfile вместо Nixpacks. Это более надежное решение.

**Что было сделано:**
- ✅ Создан `Dockerfile` для бота
- ✅ Обновлен `railway.json` для использования Dockerfile
- ✅ Dockerfile копирует только необходимые файлы

**Что нужно сделать:**
1. Сделайте commit и push:
   ```bash
   git add .
   git commit -m "Исправление деплоя Railway: использование Dockerfile"
   git push
   ```

2. Railway автоматически пересоберет проект с Dockerfile

### Вариант 2: Исправленный Nixpacks (если Dockerfile не подходит)

Если хотите использовать Nixpacks, можно переключиться обратно:

1. Измените `railway.json`:
   ```json
   {
     "$schema": "https://railway.app/railway.schema.json",
     "build": {
       "builder": "NIXPACKS"
     },
     "deploy": {
       "startCommand": "python bot.py",
       "restartPolicyType": "ON_FAILURE",
       "restartPolicyMaxRetries": 10
     }
   }
   ```

2. Используйте обновленный `nixpacks.toml` (уже создан)

## Структура файлов

Теперь у вас есть:
- `Dockerfile` - для деплоя через Docker (рекомендуется)
- `nixpacks.toml` - альтернативная конфигурация для Nixpacks
- `railway.json` - настроен на использование Dockerfile

## Проверка деплоя

После push в GitHub:

1. Откройте Railway Dashboard
2. Проверьте логи деплоя
3. Убедитесь, что статус зеленый
4. Проверьте, что бот отвечает в Telegram

## Если ошибка продолжается

### Для Dockerfile:
- Убедитесь, что `Dockerfile` находится в корне проекта
- Проверьте, что `bot.py` и `requirements.txt` существуют
- Убедитесь, что переменная `BOT_TOKEN` установлена в Railway

### Для Nixpacks:
- Проверьте, что `nixpacks.toml` находится в корне
- Убедитесь, что используется Python 3.11
- Проверьте логи на наличие других ошибок

## Дополнительные настройки

### Переменные окружения в Railway:
- `BOT_TOKEN` - токен бота (обязательно)
- `PYTHONUNBUFFERED=1` - для корректного вывода логов (опционально)

### Проверка работы:
```bash
# В Railway Dashboard откройте Logs
# Вы должны увидеть: "Бот запущен!"
```

---

**Рекомендация:** Используйте Dockerfile - это более надежное и предсказуемое решение.

