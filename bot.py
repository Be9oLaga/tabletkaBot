import telebot
from telebot import types
import json
import threading
import time
import os
from datetime import datetime, timedelta
from collections import defaultdict

# API токен бота (из переменной окружения или по умолчанию)
BOT_TOKEN = os.getenv('BOT_TOKEN', '8495674019:AAEzedXmVm20vceCJkRvNSzeGc_NsdtBoLQ')

bot = telebot.TeleBot(BOT_TOKEN)

# Хранилище данных пользователей
# Формат: {user_id: {medications: [...], city: {...}}}
user_data = {}

# Активные напоминания: {user_id: {medication_id: {message_id, last_sent, thread}}}
active_reminders = defaultdict(dict)

# Потоки для отслеживания времени
reminder_threads = {}


def load_user_data():
    """Загрузка данных пользователей из файла"""
    global user_data
    try:
        with open('user_data.json', 'r', encoding='utf-8') as f:
            user_data = json.load(f)
            # Преобразуем ключи обратно в int
            user_data = {int(k): v for k, v in user_data.items()}
    except FileNotFoundError:
        user_data = {}


def save_user_data():
    """Сохранение данных пользователей в файл"""
    with open('user_data.json', 'w', encoding='utf-8') as f:
        json.dump(user_data, f, ensure_ascii=False, indent=2)


def should_send_reminder(medication, current_date):
    """Проверка, нужно ли отправлять напоминание в этот день"""
    schedule_type = medication.get('scheduleType', 'everyDay')
    
    if schedule_type == 'everyDay':
        return True
    elif schedule_type == 'everyOtherDay':
        # Через день: проверяем четность дня с начала года
        day_of_year = current_date.timetuple().tm_yday
        return day_of_year % 2 == 1
    elif schedule_type == 'everyTwoDays':
        # Раз в 2 дня: каждые 3 дня (день приема + 2 дня перерыва)
        day_of_year = current_date.timetuple().tm_yday
        return day_of_year % 3 == 1
    elif schedule_type == 'custom':
        # Кастомный режим: проверяем день недели
        day_of_week = current_date.weekday()  # 0 = понедельник, 6 = воскресенье
        # Преобразуем в формат: 0 = воскресенье, 1 = понедельник и т.д.
        day_index = (day_of_week + 1) % 7
        custom_days = medication.get('customDays', [])
        return day_index in custom_days
    
    return False


def send_reminder(user_id, medication):
    """Отправка напоминания пользователю"""
    try:
        medication_name = medication.get('name', 'Таблетки')
        time_str = medication.get('time', '')
        
        keyboard = types.InlineKeyboardMarkup()
        button = types.InlineKeyboardButton(text="✅ Выпил", callback_data=f"taken_{medication.get('id')}")
        keyboard.add(button)
        
        message = bot.send_message(
            user_id,
            f"💊 Напоминание: пора принять {medication_name}!\n⏰ Время: {time_str}",
            reply_markup=keyboard
        )
        
        return message.message_id
    except Exception as e:
        print(f"Ошибка отправки напоминания: {e}")
        return None


def check_and_send_reminders():
    """Проверка и отправка напоминаний"""
    while True:
        try:
            current_time = datetime.now()
            current_hour = current_time.hour
            current_minute = current_time.minute
            
            for user_id, data in user_data.items():
                medications = data.get('medications', [])
                
                for medication in medications:
                    med_id = medication.get('id')
                    med_time = medication.get('time', '')
                    
                    if not med_time:
                        continue
                    
                    # Парсим время
                    try:
                        hour, minute = map(int, med_time.split(':'))
                    except:
                        continue
                    
                    # Проверяем, нужно ли отправлять напоминание сегодня
                    if not should_send_reminder(medication, current_time):
                        # Если сегодня не нужно отправлять, удаляем активное напоминание
                        if user_id in active_reminders and med_id in active_reminders[user_id]:
                            del active_reminders[user_id][med_id]
                        continue
                    
                    reminder_key = f"{user_id}_{med_id}"
                    
                    # Проверяем время
                    if current_hour == hour and current_minute == minute:
                        # Проверяем, не отправляли ли мы уже напоминание в эту минуту
                        if med_id not in active_reminders.get(user_id, {}):
                            message_id = send_reminder(user_id, medication)
                            if message_id:
                                if user_id not in active_reminders:
                                    active_reminders[user_id] = {}
                                active_reminders[user_id][med_id] = {
                                    'message_id': message_id,
                                    'last_sent': current_time,
                                    'thread': None
                                }
                                
                                # Запускаем поток для повторных напоминаний
                                thread = threading.Thread(
                                    target=repeat_reminder,
                                    args=(user_id, medication, med_id),
                                    daemon=True
                                )
                                thread.start()
                                active_reminders[user_id][med_id]['thread'] = thread
            
            time.sleep(30)  # Проверяем каждые 30 секунд
            
        except Exception as e:
            print(f"Ошибка в цикле проверки напоминаний: {e}")
            import traceback
            traceback.print_exc()
            time.sleep(60)


def repeat_reminder(user_id, medication, med_id):
    """Повторение напоминания каждые 5 минут"""
    while True:
        time.sleep(300)  # 5 минут
        
        # Проверяем, все еще активно ли напоминание
        if user_id not in active_reminders or med_id not in active_reminders[user_id]:
            break
        
        try:
            send_reminder(user_id, medication)
            active_reminders[user_id][med_id]['last_sent'] = datetime.now()
        except Exception as e:
            print(f"Ошибка при повторении напоминания: {e}")
            break


@bot.message_handler(commands=['start'])
def start_message(message):
    """Обработка команды /start"""
    bot.reply_to(
        message,
        "👋 Привет! Я бот для напоминаний о таблетках.\n\n"
        "Откройте мини-приложение для настройки напоминаний.\n"
        "Используйте команду /settings для просмотра текущих настроек."
    )


@bot.message_handler(commands=['settings'])
def show_settings(message):
    """Показ текущих настроек пользователя"""
    user_id = message.from_user.id
    
    if user_id not in user_data or not user_data[user_id].get('medications'):
        bot.reply_to(
            message,
            "❌ У вас нет настроенных напоминаний.\n"
            "Откройте мини-приложение для настройки."
        )
        return
    
    data = user_data[user_id]
    city = data.get('city', {})
    medications = data.get('medications', [])
    
    response = f"📍 Город: {city.get('name', 'Не выбран')}\n\n"
    response += "💊 Ваши напоминания:\n\n"
    
    for i, med in enumerate(medications, 1):
        schedule_text = {
            'everyDay': 'Каждый день',
            'everyOtherDay': 'Через день',
            'everyTwoDays': 'Раз в 2 дня',
            'custom': 'Кастомный режим'
        }.get(med.get('scheduleType', 'everyDay'), 'Неизвестно')
        
        response += f"{i}. {med.get('name', 'Без названия')}\n"
        response += f"   ⏰ Время: {med.get('time', 'Не указано')}\n"
        response += f"   📅 График: {schedule_text}\n\n"
    
    bot.reply_to(message, response)


@bot.callback_query_handler(func=lambda call: call.data.startswith('taken_'))
def handle_taken_button(call):
    """Обработка нажатия кнопки 'Выпил'"""
    user_id = call.from_user.id
    med_id = call.data.split('_')[1]
    
    # Удаляем активное напоминание
    if user_id in active_reminders and med_id in active_reminders[user_id]:
        del active_reminders[user_id][med_id]
    
    # Редактируем сообщение
    try:
        bot.edit_message_text(
            "✅ Отлично! Напоминание отключено.",
            call.message.chat.id,
            call.message.message_id
        )
    except:
        pass
    
    bot.answer_callback_query(call.id, "✅ Спасибо! Напоминание отключено.")


@bot.message_handler(func=lambda message: True)
def handle_data_from_webapp(message):
    """Обработка данных из мини-приложения"""
    try:
        # Пытаемся распарсить JSON данные
        text = message.text or ""
        
        if text.startswith('{'):
            try:
                data = json.loads(text)
                user_id = data.get('userId')
                
                # Если userId не указан, используем ID отправителя
                if not user_id:
                    user_id = message.from_user.id
                else:
                    user_id = int(user_id)
                
                # Сохраняем данные пользователя
                user_data[user_id] = {
                    'city': data.get('city'),
                    'medications': data.get('medications', [])
                }
                
                save_user_data()
                
                medications_count = len(data.get('medications', []))
                city_name = data.get('city', {}).get('name', 'Не указан') if data.get('city') else 'Не указан'
                
                # Формируем ответ с сообщением для каждого напоминания
                response = f"✅ Данные сохранены!\n"
                response += f"📍 Город: {city_name}\n"
                response += f"💊 Напоминаний: {medications_count}\n\n"
                
                # Добавляем сообщение для каждого созданного напоминания
                medications = data.get('medications', [])
                for med in medications:
                    med_name = med.get('name', 'Без названия')
                    response += f"✅ Напоминание пить таблетки \"{med_name}\" успешно создано!\n"
                
                response += f"\nБот будет отправлять вам напоминания в указанное время.\n"
                response += f"Используйте /settings для просмотра настроек."
                
                bot.reply_to(message, response)
                return
            except json.JSONDecodeError:
                pass
        
        # Если это не JSON, проверяем команды или просто отвечаем
        if message.text.startswith('/'):
            return  # Команды обрабатываются отдельными хендлерами
        
        bot.reply_to(
            message,
            "👋 Привет! Я бот для напоминаний о таблетках.\n\n"
            "Откройте мини-приложение для настройки напоминаний.\n"
            "Используйте /settings для просмотра текущих настроек."
        )
    except Exception as e:
        print(f"Ошибка обработки данных: {e}")
        import traceback
        traceback.print_exc()
        bot.reply_to(message, "Произошла ошибка при обработке данных.")


if __name__ == '__main__':
    # Загружаем данные пользователей
    load_user_data()
    
    # Запускаем поток для проверки напоминаний
    reminder_thread = threading.Thread(target=check_and_send_reminders, daemon=True)
    reminder_thread.start()
    
    print("Бот запущен!")
    bot.infinity_polling()

