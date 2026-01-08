const functions = require('firebase-functions');
const admin = require('firebase-admin');
const TelegramBot = require('node-telegram-bot-api');

admin.initializeApp();

const BOT_TOKEN = "8495674019:AAEzedXmVm20vceCJkRvNSzeGc_NsdtBoLQ";
const bot = new TelegramBot(BOT_TOKEN, { polling: true });

// Хранилище данных пользователей в Firestore
const db = admin.firestore();

// Активные напоминания
const activeReminders = new Map();

// Загрузка данных пользователя
async function loadUserData(userId) {
  try {
    const doc = await db.collection('users').doc(userId.toString()).get();
    if (doc.exists) {
      return doc.data();
    }
    return null;
  } catch (error) {
    console.error('Ошибка загрузки данных:', error);
    return null;
  }
}

// Сохранение данных пользователя
async function saveUserData(userId, data) {
  try {
    const userRef = db.collection('users').doc(userId.toString());
    await userRef.set({
      ...data,
      userId: userId,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    }, { merge: true });
    
    // Сохраняем каждое напоминание отдельно для лучшей структуры
    if (data.medications && data.medications.length > 0) {
      const remindersRef = userRef.collection('reminders');
      const batch = db.batch();
      
      // Удаляем старые напоминания
      const oldReminders = await remindersRef.get();
      oldReminders.forEach(doc => batch.delete(doc.ref));
      
      // Добавляем новые напоминания
      data.medications.forEach(med => {
        const medRef = remindersRef.doc(med.id);
        batch.set(medRef, {
          ...med,
          userId: userId,
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
          updatedAt: admin.firestore.FieldValue.serverTimestamp()
        });
      });
      
      await batch.commit();
    }
  } catch (error) {
    console.error('Ошибка сохранения данных:', error);
    throw error;
  }
}

// Проверка, нужно ли отправлять напоминание
function shouldSendReminder(medication, currentDate) {
  const scheduleType = medication.scheduleType || 'everyDay';
  
  if (scheduleType === 'everyDay') {
    return true;
  } else if (scheduleType === 'everyOtherDay') {
    const dayOfYear = currentDate.getDate() + (currentDate.getMonth() * 30);
    return dayOfYear % 2 === 1;
  } else if (scheduleType === 'everyTwoDays') {
    const dayOfYear = currentDate.getDate() + (currentDate.getMonth() * 30);
    return dayOfYear % 3 === 1;
  } else if (scheduleType === 'custom') {
    const dayOfWeek = currentDate.getDay(); // 0 = воскресенье, 6 = суббота
    const customDays = medication.customDays || [];
    return customDays.includes(dayOfWeek);
  }
  
  return false;
}

// Отправка напоминания
async function sendReminder(userId, medication) {
  try {
    const medicationName = medication.name || 'Таблетки';
    const timeStr = medication.time || '';
    
    const keyboard = {
      inline_keyboard: [[
        { text: "✅ Выпил", callback_data: `taken_${medication.id}` }
      ]]
    };
    
    const message = await bot.sendMessage(
      userId,
      `💊 Напоминание: пора принять ${medicationName}!\n⏰ Время: ${timeStr}`,
      { reply_markup: keyboard }
    );
    
    return message.message_id;
  } catch (error) {
    console.error('Ошибка отправки напоминания:', error);
    return null;
  }
}

// Сохранение активного напоминания в Firestore
async function saveActiveReminder(userId, medId, reminderData) {
  try {
    await db.collection('users').doc(userId.toString())
      .collection('activeReminders').doc(medId).set({
        ...reminderData,
        createdAt: admin.firestore.FieldValue.serverTimestamp()
      });
  } catch (error) {
    console.error('Ошибка сохранения активного напоминания:', error);
  }
}

// Удаление активного напоминания из Firestore
async function removeActiveReminder(userId, medId) {
  try {
    await db.collection('users').doc(userId.toString())
      .collection('activeReminders').doc(medId).delete();
  } catch (error) {
    console.error('Ошибка удаления активного напоминания:', error);
  }
}

// Проверка активного напоминания в Firestore
async function hasActiveReminder(userId, medId) {
  try {
    const doc = await db.collection('users').doc(userId.toString())
      .collection('activeReminders').doc(medId).get();
    return doc.exists;
  } catch (error) {
    console.error('Ошибка проверки активного напоминания:', error);
    return false;
  }
}

// Логирование отправленного напоминания
async function logReminderSent(userId, medication, messageId) {
  try {
    await db.collection('users').doc(userId.toString())
      .collection('reminderLogs').add({
        medicationId: medication.id,
        medicationName: medication.name,
        time: medication.time,
        messageId: messageId,
        sentAt: admin.firestore.FieldValue.serverTimestamp()
      });
  } catch (error) {
    console.error('Ошибка логирования напоминания:', error);
  }
}

// Проверка и отправка напоминаний
async function checkAndSendReminders() {
  try {
    const currentTime = new Date();
    const currentHour = currentTime.getHours();
    const currentMinute = currentTime.getMinutes();
    
    const usersSnapshot = await db.collection('users').get();
    
    for (const userDoc of usersSnapshot.docs) {
      const userId = parseInt(userDoc.id);
      const userData = userDoc.data();
      
      // Загружаем напоминания из подколлекции
      const remindersSnapshot = await db.collection('users').doc(userId.toString())
        .collection('reminders').get();
      
      if (remindersSnapshot.empty) {
        // Fallback: используем данные из основного документа
        const medications = userData.medications || [];
        for (const medication of medications) {
          await processReminder(userId, medication, currentTime, currentHour, currentMinute);
        }
      } else {
        // Используем данные из подколлекции
        for (const reminderDoc of remindersSnapshot.docs) {
          const medication = reminderDoc.data();
          await processReminder(userId, medication, currentTime, currentHour, currentMinute);
        }
      }
    }
  } catch (error) {
    console.error('Ошибка в цикле проверки напоминаний:', error);
  }
}

// Обработка одного напоминания
async function processReminder(userId, medication, currentTime, currentHour, currentMinute) {
  const medId = medication.id;
  const medTime = medication.time || '';
  
  if (!medTime) return;
  
  try {
    const [hour, minute] = medTime.split(':').map(Number);
    
    if (!shouldSendReminder(medication, currentTime)) {
      // Если сегодня не нужно, удаляем активное напоминание
      const hasActive = await hasActiveReminder(userId, medId);
      if (hasActive) {
        await removeActiveReminder(userId, medId);
        activeReminders.delete(`${userId}_${medId}`);
      }
      return;
    }
    
    const reminderKey = `${userId}_${medId}`;
    
    if (currentHour === hour && currentMinute === minute) {
      const hasActive = await hasActiveReminder(userId, medId);
      
      if (!hasActive && !activeReminders.has(reminderKey)) {
        const messageId = await sendReminder(userId, medication);
        if (messageId) {
          // Сохраняем в память
          activeReminders.set(reminderKey, {
            messageId: messageId,
            lastSent: currentTime,
            medication: medication
          });
          
          // Сохраняем в Firestore
          await saveActiveReminder(userId, medId, {
            messageId: messageId,
            lastSent: currentTime.toISOString(),
            medication: medication
          });
          
          // Логируем отправку
          await logReminderSent(userId, medication, messageId);
          
          // Запускаем повторные напоминания
          startRepeatReminder(userId, medication, medId);
        }
      }
    }
  } catch (error) {
    console.error('Ошибка обработки напоминания:', error);
  }
}

// Повторные напоминания
function startRepeatReminder(userId, medication, medId) {
  const reminderKey = `${userId}_${medId}`;
  
  const repeatInterval = setInterval(async () => {
    // Проверяем в Firestore, все еще активно ли напоминание
    const hasActive = await hasActiveReminder(userId, medId);
    
    if (!hasActive && !activeReminders.has(reminderKey)) {
      clearInterval(repeatInterval);
      return;
    }
    
    try {
      const messageId = await sendReminder(userId, medication);
      if (messageId) {
        const currentTime = new Date();
        const reminder = activeReminders.get(reminderKey);
        if (reminder) {
          reminder.lastSent = currentTime;
        }
        
        // Обновляем в Firestore
        await saveActiveReminder(userId, medId, {
          messageId: messageId,
          lastSent: currentTime.toISOString(),
          medication: medication
        });
        
        // Логируем повторную отправку
        await logReminderSent(userId, medication, messageId);
      }
    } catch (error) {
      console.error('Ошибка при повторении напоминания:', error);
      clearInterval(repeatInterval);
      await removeActiveReminder(userId, medId);
    }
  }, 5 * 60 * 1000); // 5 минут
}

// Обработка команды /start
bot.onText(/\/start/, async (msg) => {
  const chatId = msg.chat.id;
  await bot.sendMessage(
    chatId,
    "👋 Привет! Я бот для напоминаний о таблетках.\n\n" +
    "Откройте мини-приложение для настройки напоминаний.\n" +
    "Используйте команду /settings для просмотра текущих настроек."
  );
});

// Обработка команды /settings
bot.onText(/\/settings/, async (msg) => {
  const chatId = msg.chat.id;
  const userId = msg.from.id;
  
  const data = await loadUserData(userId);
  
  if (!data || !data.medications || data.medications.length === 0) {
    await bot.sendMessage(
      chatId,
      "❌ У вас нет настроенных напоминаний.\n" +
      "Откройте мини-приложение для настройки."
    );
    return;
  }
  
  const city = data.city || {};
  const medications = data.medications || [];
  
  let response = `📍 Город: ${city.name || 'Не выбран'}\n\n`;
  response += "💊 Ваши напоминания:\n\n";
  
  medications.forEach((med, i) => {
    const scheduleText = {
      'everyDay': 'Каждый день',
      'everyOtherDay': 'Через день',
      'everyTwoDays': 'Раз в 2 дня',
      'custom': 'Кастомный режим'
    }[med.scheduleType || 'everyDay'] || 'Неизвестно';
    
    response += `${i + 1}. ${med.name || 'Без названия'}\n`;
    response += `   ⏰ Время: ${med.time || 'Не указано'}\n`;
    response += `   📅 График: ${scheduleText}\n\n`;
  });
  
  await bot.sendMessage(chatId, response);
});

// Обработка кнопки "Выпил"
bot.on('callback_query', async (query) => {
  const chatId = query.message.chat.id;
  const data = query.data;
  
  if (data && data.startsWith('taken_')) {
    const medId = data.split('_')[1];
    const userId = query.from.id;
    const reminderKey = `${userId}_${medId}`;
    
    // Удаляем активное напоминание из памяти
    if (activeReminders.has(reminderKey)) {
      activeReminders.delete(reminderKey);
    }
    
    // Удаляем активное напоминание из Firestore
    await removeActiveReminder(userId, medId);
    
    // Логируем подтверждение приема
    try {
      await db.collection('users').doc(userId.toString())
        .collection('reminderLogs').add({
          medicationId: medId,
          action: 'taken',
          confirmedAt: admin.firestore.FieldValue.serverTimestamp()
        });
    } catch (error) {
      console.error('Ошибка логирования подтверждения:', error);
    }
    
    try {
      await bot.editMessageText(
        "✅ Отлично! Напоминание отключено.",
        {
          chat_id: chatId,
          message_id: query.message.message_id
        }
      );
    } catch (error) {
      // Игнорируем ошибку, если сообщение уже было изменено
    }
    
    await bot.answerCallbackQuery(query.id, { text: "✅ Спасибо! Напоминание отключено." });
  }
});

// Обработка данных из мини-приложения
bot.on('message', async (msg) => {
  const chatId = msg.chat.id;
  const userId = msg.from.id;
  const text = msg.text || '';
  
  // Пытаемся распарсить JSON данные
  if (text.startsWith('{')) {
    try {
      const data = JSON.parse(text);
      
      // Сохраняем данные пользователя
      const userData = {
        city: data.city || null,
        medications: data.medications || [],
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      };
      
      await saveUserData(userId, userData);
      
      const medicationsCount = (data.medications || []).length;
      const cityName = (data.city && data.city.name) ? data.city.name : 'Не указан';
      
      // Отправляем подтверждение для каждого добавленного напоминания
      if (medicationsCount > 0) {
        let response = `✅ Данные сохранены!\n`;
        response += `📍 Город: ${cityName}\n`;
        response += `💊 Напоминаний: ${medicationsCount}\n\n`;
        
        // Добавляем сообщение для каждого напоминания
        data.medications.forEach((med) => {
          const medName = med.name || 'Без названия';
          response += `✅ Напоминание пить таблетки "${medName}" успешно создано!\n`;
        });
        
        response += `\nБот будет отправлять вам напоминания в указанное время.\n`;
        response += `Используйте /settings для просмотра настроек.`;
        
        await bot.sendMessage(chatId, response);
      } else {
        await bot.sendMessage(
          chatId,
          `✅ Данные сохранены!\n📍 Город: ${cityName}\n\n` +
          `Добавьте напоминания в мини-приложении.`
        );
      }
      return;
    } catch (error) {
      console.error('Ошибка парсинга JSON:', error);
    }
  }
  
  // Если это не JSON и не команда, просто отвечаем
  if (!text.startsWith('/')) {
    await bot.sendMessage(
      chatId,
      "👋 Привет! Я бот для напоминаний о таблетках.\n\n" +
      "Откройте мини-приложение для настройки напоминаний.\n" +
      "Используйте /settings для просмотра текущих настроек."
    );
  }
});

// Планировщик для проверки напоминаний (каждую минуту)
exports.checkReminders = functions.pubsub.schedule('every 1 minutes').onRun(async (context) => {
  await checkAndSendReminders();
  return null;
});

// HTTP функция для ручного запуска проверки (опционально)
exports.manualCheck = functions.https.onRequest(async (req, res) => {
  await checkAndSendReminders();
  res.json({ status: 'ok' });
});

// Экспорт бота для вебхуков (если нужно)
exports.telegramWebhook = functions.https.onRequest(async (req, res) => {
  bot.processUpdate(req.body);
  res.sendStatus(200);
});

