# Настройка Firestore для бота

## Структура базы данных

База данных Firestore организована следующим образом:

```
users/
  {userId}/
    - city: { name: string, timezone: string }
    - medications: Array<Medication>
    - userId: number
    - createdAt: Timestamp
    - updatedAt: Timestamp
    
    reminders/
      {medicationId}/
        - id: string
        - name: string
        - time: string (HH:MM)
        - scheduleType: string
        - customDays: Array<number>
        - userId: number
        - createdAt: Timestamp
        - updatedAt: Timestamp
    
    activeReminders/
      {medicationId}/
        - messageId: number
        - lastSent: string (ISO date)
        - medication: Medication
        - createdAt: Timestamp
    
    reminderLogs/
      {logId}/
        - medicationId: string
        - medicationName: string
        - time: string
        - messageId: number
        - sentAt: Timestamp
        - action: string (optional, 'taken')
        - confirmedAt: Timestamp (optional)
```

## Установка правил безопасности

1. Откройте Firebase Console
2. Перейдите в Firestore Database
3. Откройте вкладку "Rules"
4. Скопируйте содержимое файла `firestore.rules`
5. Нажмите "Publish"

Или используйте Firebase CLI:

```bash
firebase deploy --only firestore:rules
```

## Инициализация Firestore

Firestore автоматически создастся при первом сохранении данных. Но вы можете создать базу данных вручную:

1. Откройте Firebase Console
2. Перейдите в Firestore Database
3. Нажмите "Create database"
4. Выберите режим:
   - **Production mode** (рекомендуется) - с правилами безопасности
   - **Test mode** - для разработки (открытый доступ на 30 дней)
5. Выберите регион (желательно ближайший к вашим пользователям)

## Проверка работы

После деплоя функций проверьте:

1. Откройте мини-приложение
2. Добавьте напоминание
3. Отправьте данные боту
4. Проверьте в Firebase Console, что данные появились в Firestore:
   - `users/{userId}` - основная информация
   - `users/{userId}/reminders/{medicationId}` - напоминания
   - `users/{userId}/reminderLogs/` - логи отправки

## Мониторинг

В Firebase Console вы можете:

- Просматривать все данные пользователей
- Видеть логи отправленных напоминаний
- Отслеживать активные напоминания
- Анализировать использование через Analytics

## Резервное копирование

Рекомендуется настроить автоматическое резервное копирование:

1. В Firebase Console перейдите в Firestore
2. Откройте "Backups"
3. Настройте расписание резервного копирования

## Ограничения бесплатного плана

- 50,000 чтений в день
- 20,000 записей в день
- 20,000 удалений в день
- 1 GB хранилища

Для продакшена с большим количеством пользователей может потребоваться платный план.

