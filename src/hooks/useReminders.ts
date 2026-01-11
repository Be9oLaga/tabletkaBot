import { useEffect, useCallback } from 'react';
import type { Medication } from '../utils/api';
import { requestNotificationPermission, showMedicationReminder } from '../utils/notifications';

// Проверка, нужно ли отправлять напоминание
function shouldSendReminder(medication: Medication, currentDate: Date): boolean {
  const scheduleType = medication.scheduleType || 'everyDay';

  if (scheduleType === 'everyDay') {
    return true;
  } else if (scheduleType === 'everyOtherDay') {
    const dayOfYear = Math.floor((currentDate.getTime() - new Date(currentDate.getFullYear(), 0, 0).getTime()) / 86400000);
    return dayOfYear % 2 === 1;
  } else if (scheduleType === 'everyTwoDays') {
    const dayOfYear = Math.floor((currentDate.getTime() - new Date(currentDate.getFullYear(), 0, 0).getTime()) / 86400000);
    return dayOfYear % 3 === 1;
  } else if (scheduleType === 'custom') {
    const dayOfWeek = currentDate.getDay(); // 0 = воскресенье, 6 = суббота
    const customDays = medication.customDays || [];
    return customDays.includes(dayOfWeek);
  }

  return false;
}

// Проверка времени напоминания (с точностью до минуты)
function isReminderTime(medication: Medication, currentTime: Date): boolean {
  try {
    const [hour, minute] = medication.time.split(':').map(Number);
    const currentHour = currentTime.getHours();
    const currentMinute = currentTime.getMinutes();
    return currentHour === hour && currentMinute === minute;
  } catch (error) {
    console.error('Ошибка проверки времени:', error);
    return false;
  }
}

// Хук для управления напоминаниями
export function useReminders(medications: Medication[]) {
  // Запрос разрешения на уведомления
  useEffect(() => {
    requestNotificationPermission();
  }, []);

  // Проверка напоминаний
  const checkReminders = useCallback(() => {
    const now = new Date();
    const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

    medications.forEach((medication) => {
      // Проверяем, нужно ли отправлять напоминание сегодня
      if (!shouldSendReminder(medication, now)) {
        return;
      }

      // Проверяем время
      if (isReminderTime(medication, now)) {
        // Проверяем, не отправляли ли уже напоминание в эту минуту
        const lastReminderKey = `lastReminder_${medication.id}_${currentTime}`;
        const lastReminder = localStorage.getItem(lastReminderKey);
        const currentMinute = now.getMinutes();

        if (!lastReminder || lastReminder !== currentMinute.toString()) {
          showMedicationReminder(medication.name, medication.time);
          localStorage.setItem(lastReminderKey, currentMinute.toString());

          // Удаляем старый ключ через минуту
          setTimeout(() => {
            localStorage.removeItem(lastReminderKey);
          }, 60000);
        }
      }
    });
  }, [medications]);

  // Запуск проверки каждые 30 секунд
  useEffect(() => {
    checkReminders();
    const interval = setInterval(checkReminders, 30000); // Проверяем каждые 30 секунд

    return () => clearInterval(interval);
  }, [checkReminders]);
}

