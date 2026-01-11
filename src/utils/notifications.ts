// Функции для работы с браузерными уведомлениями

export async function requestNotificationPermission(): Promise<boolean> {
  if (!('Notification' in window)) {
    console.warn('Браузер не поддерживает уведомления');
    return false;
  }

  if (Notification.permission === 'granted') {
    return true;
  }

  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }

  return false;
}

export function showNotification(title: string, options?: NotificationOptions): Notification | null {
  if (Notification.permission !== 'granted') {
    console.warn('Разрешение на уведомления не предоставлено');
    return null;
  }

  try {
    const notification = new Notification(title, {
      icon: '/vite.svg',
      badge: '/vite.svg',
      tag: 'medication-reminder',
      requireInteraction: false,
      ...options,
    });

    notification.onclick = () => {
      window.focus();
      notification.close();
    };

    // Автоматически закрываем уведомление через 10 секунд
    setTimeout(() => {
      notification.close();
    }, 10000);

    return notification;
  } catch (error) {
    console.error('Ошибка показа уведомления:', error);
    return null;
  }
}

export function showMedicationReminder(medicationName: string, time: string): Notification | null {
  return showNotification('💊 Время принять таблетки!', {
    body: `Пора принять ${medicationName} (${time})`,
    icon: '/vite.svg',
    badge: '/vite.svg',
    tag: `medication-${medicationName}`,
    requireInteraction: true,
  });
}

