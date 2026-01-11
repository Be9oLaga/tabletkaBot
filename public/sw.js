// Service Worker для фоновых напоминаний
const CACHE_NAME = 'medication-reminder-v1';

// Установка Service Worker
self.addEventListener('install', (event) => {
  self.skipWaiting();
});

// Активация Service Worker
self.addEventListener('activate', (event) => {
  event.waitUntil(clients.claim());
});

// Обработка уведомлений
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  
  event.waitUntil(
    clients.openWindow('/')
  );
});

// Фоновая синхронизация (для проверки напоминаний)
self.addEventListener('sync', (event) => {
  if (event.tag === 'check-reminders') {
    event.waitUntil(checkReminders());
  }
});

// Функция проверки напоминаний
async function checkReminders() {
  try {
    // Получаем данные из IndexedDB или через API
    const response = await fetch('/api/user/medications');
    const medications = await response.json();
    
    const now = new Date();
    const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    
    medications.forEach((medication) => {
      if (medication.time === currentTime) {
        self.registration.showNotification('💊 Время принять таблетки!', {
          body: `Пора принять ${medication.name} (${medication.time})`,
          icon: '/vite.svg',
          badge: '/vite.svg',
          tag: `medication-${medication.id}`,
          requireInteraction: true,
        });
      }
    });
  } catch (error) {
    console.error('Ошибка проверки напоминаний:', error);
  }
}

// Периодическая синхронизация (каждую минуту)
setInterval(() => {
  checkReminders();
}, 60000);

