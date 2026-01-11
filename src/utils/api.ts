const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

// Получить или создать userId
function getUserId(): string {
  let userId = localStorage.getItem('userId');
  if (!userId) {
    userId = crypto.randomUUID();
    localStorage.setItem('userId', userId);
  }
  return userId;
}

// Заголовки для запросов
function getHeaders(): HeadersInit {
  return {
    'Content-Type': 'application/json',
    'X-User-Id': getUserId(),
  };
}

export interface UserData {
  userId: string;
  city: City | null;
  medications: Medication[];
  createdAt?: string;
  updatedAt?: string;
}

export interface City {
  name: string;
  timezone: string;
}

export interface Medication {
  id: string;
  name: string;
  time: string;
  scheduleType: 'everyDay' | 'everyOtherDay' | 'everyTwoDays' | 'custom';
  customDays: number[];
  createdAt?: string;
}

// Получить данные пользователя
export async function getUserData(): Promise<UserData> {
  const response = await fetch(`${API_URL}/api/user`, {
    headers: getHeaders(),
  });
  if (!response.ok) {
    throw new Error('Ошибка загрузки данных');
  }
  return response.json();
}

// Сохранить данные пользователя
export async function saveUserData(city: City | null, medications: Medication[]): Promise<UserData> {
  const response = await fetch(`${API_URL}/api/user`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ city, medications }),
  });
  if (!response.ok) {
    throw new Error('Ошибка сохранения данных');
  }
  return response.json();
}

// Добавить напоминание
export async function addMedication(medication: Omit<Medication, 'id' | 'createdAt'>): Promise<Medication> {
  const response = await fetch(`${API_URL}/api/user/medications`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(medication),
  });
  if (!response.ok) {
    throw new Error('Ошибка добавления напоминания');
  }
  const data = await response.json();
  return data.medication;
}

// Удалить напоминание
export async function deleteMedication(medicationId: string): Promise<void> {
  const response = await fetch(`${API_URL}/api/user/medications/${medicationId}`, {
    method: 'DELETE',
    headers: getHeaders(),
  });
  if (!response.ok) {
    throw new Error('Ошибка удаления напоминания');
  }
}

// Получить все напоминания
export async function getMedications(): Promise<Medication[]> {
  const response = await fetch(`${API_URL}/api/user/medications`, {
    headers: getHeaders(),
  });
  if (!response.ok) {
    throw new Error('Ошибка загрузки напоминаний');
  }
  return response.json();
}

