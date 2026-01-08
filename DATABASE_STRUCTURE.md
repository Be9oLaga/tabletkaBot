# Структура базы данных Firestore

## Описание

База данных организована для хранения данных пользователей, их напоминаний и логов отправки.

## Коллекции

### 1. `users/{userId}`

Основная информация о пользователе.

**Поля:**
- `userId` (number) - ID пользователя Telegram
- `city` (object) - Выбранный город
  - `name` (string) - Название города
  - `timezone` (string) - Часовой пояс
- `medications` (array) - Массив напоминаний (legacy, для совместимости)
- `createdAt` (Timestamp) - Дата создания записи
- `updatedAt` (Timestamp) - Дата последнего обновления

### 2. `users/{userId}/reminders/{medicationId}`

Отдельные напоминания пользователя (подколлекция).

**Поля:**
- `id` (string) - Уникальный ID напоминания
- `name` (string) - Название таблеток
- `time` (string) - Время приема (формат HH:MM)
- `scheduleType` (string) - Тип графика:
  - `everyDay` - Каждый день
  - `everyOtherDay` - Через день
  - `everyTwoDays` - Раз в 2 дня
  - `custom` - Кастомный режим
- `customDays` (array<number>) - Дни недели для кастомного режима (0-6, где 0=воскресенье)
- `userId` (number) - ID пользователя
- `createdAt` (Timestamp) - Дата создания
- `updatedAt` (Timestamp) - Дата обновления

### 3. `users/{userId}/activeReminders/{medicationId}`

Активные напоминания, которые ожидают подтверждения.

**Поля:**
- `messageId` (number) - ID сообщения в Telegram
- `lastSent` (string) - ISO дата последней отправки
- `medication` (object) - Данные о таблетках
- `createdAt` (Timestamp) - Дата создания

### 4. `users/{userId}/reminderLogs/{logId}`

Логи отправленных напоминаний.

**Поля:**
- `medicationId` (string) - ID напоминания
- `medicationName` (string) - Название таблеток
- `time` (string) - Время приема
- `messageId` (number) - ID сообщения
- `sentAt` (Timestamp) - Время отправки
- `action` (string, optional) - Действие: `taken` при подтверждении
- `confirmedAt` (Timestamp, optional) - Время подтверждения

## Примеры запросов

### Получить все напоминания пользователя

```javascript
const reminders = await db.collection('users').doc(userId.toString())
  .collection('reminders').get();
```

### Получить активные напоминания

```javascript
const active = await db.collection('users').doc(userId.toString())
  .collection('activeReminders').get();
```

### Получить логи за последние 7 дней

```javascript
const sevenDaysAgo = new Date();
sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

const logs = await db.collection('users').doc(userId.toString())
  .collection('reminderLogs')
  .where('sentAt', '>=', sevenDaysAgo)
  .orderBy('sentAt', 'desc')
  .get();
```

## Индексы

Firestore автоматически создаст необходимые индексы. Если появятся предупреждения, создайте индексы вручную через Firebase Console.

## Безопасность

Правила безопасности находятся в файле `firestore.rules`. Они обеспечивают:
- Доступ пользователей только к своим данным
- Системный доступ для функций Firebase
- Защиту от несанкционированного доступа

