"""
Версия бота для работы с Firestore через REST API
Используйте этот файл для бесплатного хостинга (Railway, Render и т.д.)
"""
import telebot
from telebot import types
import json
import threading
import time
import requests
from datetime import datetime, timedelta
from collections import defaultdict

# API токен бота
BOT_TOKEN = "8495674019:AAEzedXmVm20vceCJkRvNSzeGc_NsdtBoLQ"

# Firebase конфигурация (замените на свои значения)
FIREBASE_PROJECT_ID = "table-1-1"  # Ваш Firebase проект ID
FIREBASE_API_KEY = ""  # Получите из Firebase Console -> Project Settings -> General

bot = telebot.TeleBot(BOT_TOKEN)

# Активные напоминания в памяти
active_reminders = defaultdict(dict)

# Функции для работы с Firestore через REST API
def get_firestore_url(collection, doc_id=None, subcollection=None, subdoc_id=None):
    """Формирует URL для Firestore REST API"""
    base_url = f"https://firestore.googleapis.com/v1/projects/{FIREBASE_PROJECT_ID}/databases/(default)/documents"
    path = f"{collection}/{doc_id}" if doc_id else collection
    if subcollection and subdoc_id:
        path += f"/{subcollection}/{subdoc_id}"
    elif subcollection:
        path += f"/{subcollection}"
    return f"{base_url}/{path}"

def load_user_data(user_id):
    """Загрузка данных пользователя из Firestore"""
    try:
        url = get_firestore_url("users", str(user_id))
        response = requests.get(url)
        if response.status_code == 200:
            data = response.json()
            if 'fields' in data:
                # Преобразуем Firestore формат в обычный
                result = {}
                if 'city' in data['fields']:
                    result['city'] = parse_firestore_value(data['fields']['city'])
                if 'medications' in data['fields']:
                    result['medications'] = parse_firestore_value(data['fields']['medications'])
                return result
        return None
    except Exception as e:
        print(f"Ошибка загрузки данных: {e}")
        return None

def save_user_data(user_id, data):
    """Сохранение данных пользователя в Firestore"""
    try:
        url = get_firestore_url("users", str(user_id))
        
        # Преобразуем данные в формат Firestore
        firestore_data = {
            "fields": {
                "userId": {"integerValue": str(user_id)},
                "updatedAt": {"timestampValue": datetime.utcnow().isoformat() + "Z"}
            }
        }
        
        if data.get('city'):
            firestore_data["fields"]["city"] = convert_to_firestore(data['city'])
        
        if data.get('medications'):
            firestore_data["fields"]["medications"] = convert_to_firestore(data['medications'])
        
        response = requests.patch(url, json=firestore_data)
        return response.status_code in [200, 201]
    except Exception as e:
        print(f"Ошибка сохранения данных: {e}")
        return False

def parse_firestore_value(field):
    """Парсинг значения из Firestore формата"""
    if 'stringValue' in field:
        return field['stringValue']
    elif 'integerValue' in field:
        return int(field['integerValue'])
    elif 'arrayValue' in field:
        return [parse_firestore_value(item) for item in field['arrayValue'].get('values', [])]
    elif 'mapValue' in field:
        result = {}
        for key, value in field['mapValue'].get('fields', {}).items():
            result[key] = parse_firestore_value(value)
        return result
    return None

def convert_to_firestore(value):
    """Преобразование значения в формат Firestore"""
    if isinstance(value, str):
        return {"stringValue": value}
    elif isinstance(value, int):
        return {"integerValue": str(value)}
    elif isinstance(value, list):
        return {
            "arrayValue": {
                "values": [convert_to_firestore(item) for item in value]
            }
        }
    elif isinstance(value, dict):
        return {
            "mapValue": {
                "fields": {k: convert_to_firestore(v) for k, v in value.items()}
            }
        }
    return {"nullValue": None}

# Остальные функции остаются такими же, как в bot.py
# (should_send_reminder, send_reminder, и т.д.)

# Для простоты используем локальное хранилище как fallback
user_data = {}

def load_user_data_local():
    """Загрузка из локального файла (fallback)"""
    global user_data
    try:
        with open('user_data.json', 'r', encoding='utf-8') as f:
            user_data = json.load(f)
            user_data = {int(k): v for k, v in user_data.items()}
    except FileNotFoundError:
        user_data = {}

def save_user_data_local():
    """Сохранение в локальный файл (fallback)"""
    with open('user_data.json', 'w', encoding='utf-8') as f:
        json.dump(user_data, f, ensure_ascii=False, indent=2)

# Используйте локальное хранилище для бесплатного хостинга
load_user_data_local()

# Остальной код такой же, как в bot.py
# (обработчики команд, проверка напоминаний и т.д.)

if __name__ == '__main__':
    print("Бот запущен!")
    bot.infinity_polling()

