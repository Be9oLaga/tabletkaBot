# Установка зависимостей

## Проблема с импортом telebot

Если вы видите ошибку `Import "telebot" could not be resolved`, это означает, что библиотека `pyTelegramBotAPI` не установлена.

## Решение

### Вариант 1: Установка через pip (рекомендуется)

Откройте терминал в папке проекта и выполните:

```bash
pip install pyTelegramBotAPI
```

или

```bash
pip install -r requirements.txt
```

### Вариант 2: Установка в виртуальном окружении (рекомендуется для изоляции)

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
```

### Вариант 3: Если pip не работает

Попробуйте использовать `pip3` вместо `pip`:

```bash
pip3 install pyTelegramBotAPI
```

## Проверка установки

После установки проверьте:

```bash
python -c "import telebot; print('OK')"
```

Если выводится "OK", значит библиотека установлена правильно.

## Примечание

Файлы `pyrightconfig.json` и `.pylintrc` созданы для отключения предупреждений линтера, но библиотеку все равно нужно установить для работы бота.

