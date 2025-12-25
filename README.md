# Exchange Board - Курсы валют ЦБ РФ

Веб-приложение для отображения курсов валют (CNY, USD, EUR) к российскому рублю с сохранением истории запросов.

## 📋 Описание

Проект состоит из двух частей:
- **Backend**: Bun + Fastify + MongoDB
- **Frontend**: Vue 3 + Vite

Приложение получает актуальные курсы валют из API Центрального Банка России, сравнивает их с предыдущими значениями и сохраняет историю всех запросов в базе данных MongoDB.

## 🎯 Основные возможности

- Получение актуальных курсов USD, EUR и CNY к RUB
- Цветовые индикаторы изменения курсов (зеленый ↑, красный ↓, серый =)
- Сохранение истории всех запросов в MongoDB
- Ограничение частоты запросов (1 запрос/минуту на IP)
- Адаптивный дизайн интерфейса

## 🛠️ Технологический стек

### Backend
- **Runtime**: Bun
- **Framework**: Fastify
- **Database**: MongoDB
- **XML Parser**: fast-xml-parser
- **Additional**: dotenv, @fastify/cors, @fastify/rate-limit

### Frontend
- **Framework**: Vue 3 (Composition API)
- **Build Tool**: Vite
- **HTTP Client**: Axios
- **Language**: TypeScript

## 📦 Предварительные требования

Перед установкой убедитесь, что у вас установлены:

- [Bun](https://bun.sh/) >= 1.0.0
- [Node.js](https://nodejs.org/) >= 18.0.0 (для frontend)
- [MongoDB](https://www.mongodb.com/try/download/community) >= 6.0.0
- npm или yarn (для frontend)

## 🚀 Установка и запуск

### 1. Клонирование репозитория

```bash
cd C:\Users\A.Tolmachev\Documents\exchange-board
```

### 2. Настройка Backend

#### 2.1. Установка зависимостей

```bash
cd backend
bun install
```

#### 2.2. Настройка переменных окружения

Создайте файл `.env` в директории `backend`:

```bash
cp .env.example .env
```

Отредактируйте `.env` файл:

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/currencydb
TRUST_PROXY=true
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX=1
CORS_ALLOW_ORIGINS=*
```

#### 2.3. Запуск MongoDB

Убедитесь, что MongoDB запущен:

```bash
# Windows (если установлен как служба)
net start MongoDB

# Или запустите вручную
mongod
```

#### 2.4. Запуск Backend сервера

```bash
# Production режим
bun run start

# Development режим с hot reload
bun run dev
```

Сервер запустится на `http://localhost:3000`

### 3. Настройка Frontend

#### 3.1. Установка зависимостей

```bash
cd frontend
npm install
# или
yarn install
```

#### 3.2. Настройка переменных окружения

Создайте файл `.env` в директории `frontend`:

```bash
cp .env.example .env
```

Отредактируйте `.env` файл:

```env
VITE_API_URL=http://localhost:3000
```

#### 3.3. Запуск Frontend

```bash
# Development режим
npm run dev
# или
yarn dev
```

Приложение будет доступно по адресу `http://localhost:5173`

## 📡 API Endpoints

### GET /api/v1/currency

Возвращает курсы валют за текущий рабочий день и предшествующий рабочий день.

**Ответ (200 OK):**
```json
{
  "date": "22/12/2025",
  "rates": {
    "USD": 92.45,
    "EUR": 101.20,
    "CNY": 12.67
  },
  "previous": {
    "date": "21/12/2025",
    "rates": {
      "USD": 92.10,
      "EUR": 100.95,
      "CNY": 12.65
    }
  }
}
```

**Ошибки:**
- `429 Too Many Requests`: Слишком частые запросы
- `502 Bad Gateway`: Ошибка получения данных от ЦБ РФ

**Rate Limit**: 1 запрос в минуту на IP

### GET /api/v1/history

Возвращает последние 10 записей из истории запросов.

**Ответ (200 OK):**
```json
[
  {
    "timestamp": "2025-12-22T09:52:12.000Z",
    "ip": "127.0.0.1",
    "rates": {
      "USD": 92.45,
      "EUR": 101.20,
      "CNY": 12.67
    }
  }
]
```

## 🧪 Тестирование API с curl

### Получение курсов валют

```bash
curl http://localhost:3000/api/v1/currency
```

### Получение истории запросов

```bash
curl http://localhost:3000/api/v1/history
```

### Тестирование rate limit

```bash
# Первый запрос - успешный
curl http://localhost:3000/api/v1/currency

# Второй запрос сразу - ошибка 429
curl http://localhost:3000/api/v1/currency
```

## 📁 Структура проекта

```
exchange-board/
├── backend/
│   ├── src/
│   │   ├── db/
│   │   │   └── index.ts              # MongoDB соединение и операции
│   │   ├── plugins/
│   │   │   ├── cors.ts               # CORS конфигурация
│   │   │   └── rateLimit.ts          # Rate limiting
│   │   ├── routes/
│   │   │   ├── currency.ts           # Эндпоинт курсов валют
│   │   │   └── history.ts            # Эндпоинт истории
│   │   ├── services/
│   │   │   ├── cbrClient.ts          # Клиент API ЦБ РФ
│   │   │   └── dateUtils.ts          # Утилиты для работы с датами
│   │   ├── utils/
│   │   │   └── xmlParser.ts          # Парсер XML
│   │   └── server.ts                 # Главный файл сервера
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── CurrencyBlock.vue     # Компонент отображения курсов
│   │   │   └── HistoryList.vue       # Компонент истории
│   │   ├── App.vue                   # Главный компонент
│   │   └── main.ts                   # Точка входа
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## 🔧 Конфигурация

### Backend Environment Variables

| Переменная | Описание | Значение по умолчанию |
|------------|----------|----------------------|
| `PORT` | Порт сервера | `3000` |
| `MONGODB_URI` | URI подключения к MongoDB | `mongodb://localhost:27017/currencydb` |
| `TRUST_PROXY` | Доверять proxy заголовкам | `true` |
| `RATE_LIMIT_WINDOW_MS` | Окно rate limit (мс) | `60000` |
| `RATE_LIMIT_MAX` | Макс. запросов в окне | `1` |
| `CORS_ALLOW_ORIGINS` | Разрешенные origins | `*` |

### Frontend Environment Variables

| Переменная | Описание | Значение по умолчанию |
|------------|----------|----------------------|
| `VITE_API_URL` | URL backend API | `http://localhost:3000` |

## 🎨 UI Особенности

- **Цветовые индикаторы**:
  - 🟢 Зеленый: курс вырос относительно предыдущего дня
  - 🔴 Красный: курс упал относительно предыдущего дня
  - ⚪ Серый: нет данных для сравнения или курс не изменился

- **Автообновление**: История автоматически обновляется после успешного получения курсов

- **Адаптивный дизайн**: Интерфейс адаптируется под мобильные устройства

## 📝 Технические детали

### Формат дат

- Все даты хранятся и обрабатываются в **UTC**
- Внешний API использует формат **DD/MM/YYYY**
- База данных хранит ISO 8601 строки

### Расчет курсов

Курс валюты рассчитывается как:

```
курс = Value / Nominal
```

Где:
- `Value` - значение из XML (с заменой запятых на точки)
- `Nominal` - номинал валюты (обычно 1 или 10)

Результат округляется до 2 знаков после запятой.

### Поиск рабочего дня

Если данные за запрашиваемую дату отсутствуют, система автоматически ищет предыдущий рабочий день, делая до 7 попыток (уменьшая дату на 1 день).

### IP определение

- Используется `request.ip` из Fastify
- При `TRUST_PROXY=true` учитывается заголовок `X-Forwarded-For`
- IP сохраняется в истории как строка

## 🐛 Решение проблем

### Backend не запускается

```bash
# Проверьте версию Bun
bun --version

# Переустановите зависимости
rm -rf node_modules
bun install
```

### MongoDB connection error

```bash
# Проверьте статус MongoDB
# Windows:
net start MongoDB

# Проверьте доступность
mongo --eval "db.version()"
```

### CORS ошибки

Убедитесь, что в `.env` файле backend установлено:
```
CORS_ALLOW_ORIGINS=*
```

Или укажите конкретный origin:
```
CORS_ALLOW_ORIGINS=http://localhost:5173
```

### Rate limit срабатывает постоянно

Проверьте настройки в `.env`:
```env
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX=1
```

Для разработки можно увеличить `RATE_LIMIT_MAX` до `10`.

## 📄 Лицензия

Этот проект создан в учебных целях.

## 👨‍💻 Автор

Проект создан согласно техническому заданию для демонстрации работы с:
- Bun runtime
- Fastify framework
- MongoDB
- Vue 3 Composition API
- External API integration
- Rate limiting и CORS
- TypeScript

---

**Важно**: Для production использования необходимо:
- Изменить `CORS_ALLOW_ORIGINS` на конкретные домены
- Настроить безопасное подключение к MongoDB
- Добавить логирование
- Настроить мониторинг
- Добавить обработку ошибок и fallback механизмы
