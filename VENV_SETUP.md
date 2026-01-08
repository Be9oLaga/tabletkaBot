# Создание виртуального окружения для бота

## Windows

### Вариант 1: Через командную строку (cmd)

```cmd
cd "C:\Users\Кошмар Психопата\Desktop\uch prakt (1)\tablet"
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

### Вариант 2: Через PowerShell

```powershell
cd "C:\Users\Кошмар Психопата\Desktop\uch prakt (1)\tablet"
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Если возникает ошибка выполнения скриптов в PowerShell:
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

### Вариант 3: Через Python напрямую

```cmd
python -m venv venv
python -m pip install -r requirements.txt
```

## Linux/Mac

```bash
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

## Проверка установки

После активации виртуального окружения проверьте:

```bash
python -c "import telebot; print('OK')"
```

Если выводится "OK", значит все установлено правильно.

## Запуск бота

После активации виртуального окружения:

```bash
python bot.py
```

## Деактивация виртуального окружения

```bash
deactivate
```

## Примечание

Виртуальное окружение нужно только для локальной разработки. Для Firebase используйте Node.js версию бота в папке `functions/`.

