const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs').promises;
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 3001;
// В Railway данные хранятся в папке data внутри server
// Для локальной разработки можно использовать path.join(__dirname, '..', 'data')
// Путь к данным: на Railway - внутри server/, локально может быть ../data
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

// Создаем папку data, если её нет
async function ensureDataDir() {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
  } catch (error) {
    console.error('Ошибка создания папки data:', error);
  }
}

// Функции для работы с данными
async function readUsersFile() {
  try {
    const filePath = path.join(DATA_DIR, 'users.json');
    const data = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    if (error.code === 'ENOENT') {
      return {};
    }
    throw error;
  }
}

async function writeUsersFile(data) {
  const filePath = path.join(DATA_DIR, 'users.json');
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

// Получить или создать userId
function getOrCreateUserId(req) {
  let userId = req.headers['x-user-id'];
  if (!userId) {
    // Генерируем новый userId, если его нет
    userId = uuidv4();
  }
  return userId;
}

// API Routes

// Получить данные пользователя
app.get('/api/user', async (req, res) => {
  try {
    const userId = getOrCreateUserId(req);
    const users = await readUsersFile();
    const userData = users[userId] || { userId, city: null, medications: [] };
    res.json({ ...userData, userId });
  } catch (error) {
    console.error('Ошибка получения данных пользователя:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// Сохранить данные пользователя
app.post('/api/user', async (req, res) => {
  try {
    const userId = getOrCreateUserId(req);
    const { city, medications } = req.body;
    
    const users = await readUsersFile();
    users[userId] = {
      userId,
      city: city || null,
      medications: medications || [],
      updatedAt: new Date().toISOString(),
      createdAt: users[userId]?.createdAt || new Date().toISOString()
    };
    
    await writeUsersFile(users);
    res.json({ success: true, userId, data: users[userId] });
  } catch (error) {
    console.error('Ошибка сохранения данных:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// Добавить напоминание
app.post('/api/user/medications', async (req, res) => {
  try {
    const userId = getOrCreateUserId(req);
    const medication = req.body;
    
    if (!medication.name || !medication.time) {
      return res.status(400).json({ error: 'Необходимо указать название и время' });
    }
    
    const users = await readUsersFile();
    if (!users[userId]) {
      users[userId] = { userId, city: null, medications: [] };
    }
    
    const newMedication = {
      id: medication.id || uuidv4(),
      name: medication.name,
      time: medication.time,
      scheduleType: medication.scheduleType || 'everyDay',
      customDays: medication.customDays || [],
      createdAt: new Date().toISOString()
    };
    
    users[userId].medications.push(newMedication);
    users[userId].updatedAt = new Date().toISOString();
    
    await writeUsersFile(users);
    res.json({ success: true, medication: newMedication });
  } catch (error) {
    console.error('Ошибка добавления напоминания:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// Удалить напоминание
app.delete('/api/user/medications/:id', async (req, res) => {
  try {
    const userId = getOrCreateUserId(req);
    const medicationId = req.params.id;
    
    const users = await readUsersFile();
    if (!users[userId]) {
      return res.status(404).json({ error: 'Пользователь не найден' });
    }
    
    users[userId].medications = users[userId].medications.filter(
      m => m.id !== medicationId
    );
    users[userId].updatedAt = new Date().toISOString();
    
    await writeUsersFile(users);
    res.json({ success: true });
  } catch (error) {
    console.error('Ошибка удаления напоминания:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// Получить все напоминания пользователя
app.get('/api/user/medications', async (req, res) => {
  try {
    const userId = getOrCreateUserId(req);
    const users = await readUsersFile();
    const userData = users[userId] || { medications: [] };
    res.json(userData.medications || []);
  } catch (error) {
    console.error('Ошибка получения напоминаний:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// Получить все данные (для администрирования)
app.get('/api/users', async (req, res) => {
  try {
    const users = await readUsersFile();
    res.json(users);
  } catch (error) {
    console.error('Ошибка получения данных:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Запуск сервера
async function start() {
  try {
    await ensureDataDir();
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Сервер запущен на порту ${PORT}`);
      console.log(`Данные хранятся в: ${DATA_DIR}`);
    });
  } catch (error) {
    console.error('Ошибка запуска сервера:', error);
    process.exit(1);
  }
}

// Обработка необработанных ошибок
process.on('uncaughtException', (error) => {
  console.error('Необработанная ошибка:', error);
  // Не завершаем процесс, чтобы сервер продолжал работать
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Необработанное отклонение промиса:', reason);
  // Не завершаем процесс, чтобы сервер продолжал работать
});

start();

