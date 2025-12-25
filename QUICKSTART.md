# Быстрый старт (Windows)

## Шаг 1: Запуск MongoDB

Откройте PowerShell от имени администратора и выполните:

```powershell
net start MongoDB
```

Если MongoDB не установлен как служба, запустите его вручную:

```powershell
mongod
```

## Шаг 2: Запуск Backend

Откройте первый терминал PowerShell:

```powershell
cd C:\Users\A.Tolmachev\Documents\exchange-board\backend
bun install
bun run start
```

Backend запустится на `http://localhost:3000`

## Шаг 3: Запуск Frontend

Откройте второй терминал PowerShell:

```powershell
cd C:\Users\A.Tolmachev\Documents\exchange-board\frontend
npm install
npm run dev
```

Frontend будет доступен на `http://localhost:5173`

## Шаг 4: Открыть приложение

Откройте браузер и перейдите на:
```
http://localhost:5173
```

## Тестирование API

В третьем терминале PowerShell:

```powershell
# Получить курсы валют
curl http://localhost:3000/api/v1/currency

# Получить историю
curl http://localhost:3000/api/v1/history
```

## Остановка

- Backend: `Ctrl+C` в первом терминале
- Frontend: `Ctrl+C` во втором терминале
- MongoDB: 
  ```powershell
  net stop MongoDB
  ```

## Решение проблем

### Bun не установлен

```powershell
# Установите Bun
powershell -c "irm bun.sh/install.ps1|iex"
```

### MongoDB не установлен

Скачайте и установите с официального сайта:
https://www.mongodb.com/try/download/community

### Порт 3000 или 5173 занят

Измените порты в `.env` файлах:
- Backend: `PORT=3001` в `backend\.env`
- Frontend: `VITE_API_URL=http://localhost:3001` в `frontend\.env`
