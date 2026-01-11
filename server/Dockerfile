FROM node:18-slim

WORKDIR /app

# Копируем package.json и package-lock.json
COPY package*.json ./

# Устанавливаем зависимости
RUN npm ci --only=production

# Копируем остальные файлы
COPY . .

# Создаем папку для данных
RUN mkdir -p /app/data && chmod 755 /app/data

# Открываем порт
EXPOSE 3001

# Запускаем приложение
CMD ["node", "index.js"]

