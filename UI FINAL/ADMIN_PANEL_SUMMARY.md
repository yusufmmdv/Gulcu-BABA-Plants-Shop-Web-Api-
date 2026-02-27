# ADMIN PANEL API INTEGRATION - SUMMARY

## ✅ Что было сделано:

### 1. API Клиент (`js/admin-api.js`)
Создан полный API клиент со всеми необходимыми функциями:
- **Products**: CRUD операции + загрузка изображений
- **Orders**: Управление заказами + статистика
- **Users**: Управление пользователями + роли + ban/unban
- **Blog**: CRUD для блог постов + загрузка изображений
- **Dashboard**: Статистика, графики, топ продукты
- **Settings**: Настройки магазина
- **Categories**: Управление категориями
- **Helper функции**: форматирование, валидация, уведомления

### 2. Страничные контроллеры
Созданы JavaScript файлы для каждой страницы админ-панели:

- **`admin-dashboard.js`** - Загружает статистику, графики, последние заказы
- **`admin-products.js`** - Список продуктов, поиск, пагинация, удаление
- **`admin-orders.js`** - Управление заказами, изменение статусов
- **`admin-users.js`** - Управление пользователями, изменение ролей, ban
- **`admin-blog.js`** - Управление блог постами

### 3. Интеграция в HTML
Обновлены HTML страницы, подключены скрипты:
```html
<script src="../js/config.js"></script>
<script src="../js/api.js"></script>
<script src="../js/admin-api.js"></script>
<script src="../js/admin.js"></script>
<script src="../js/admin-[page].js"></script>
```

Обновлены страницы:
- ✅ dashboard.html
- ✅ manage-products.html
- ✅ manage-orders.html
- ✅ manage-users.html
- ✅ manage-blog.html

### 4. Документация
Создан файл `admin/API_INTEGRATION.md` с полной документацией:
- Список всех API endpoints
- Формат запросов и ответов
- Настройка CORS
- Troubleshooting
- Примеры использования

## 📋 Backend Requirements

Backend API должен предоставлять следующие endpoints:

### Products
```
GET    /api/admin/products           - Список продуктов (pagination)
GET    /api/admin/products/:id       - Один продукт
POST   /api/admin/products           - Создать продукт
PUT    /api/admin/products/:id       - Обновить продукт
DELETE /api/admin/products/:id       - Удалить продукт
POST   /api/admin/products/:id/image - Загрузить изображение
```

### Orders
```
GET    /api/admin/orders                 - Список заказов
GET    /api/admin/orders/:id             - Один заказ
PUT    /api/admin/orders/:id/status      - Изменить статус
DELETE /api/admin/orders/:id             - Удалить заказ
GET    /api/admin/orders/stats           - Статистика заказов
```

### Users
```
GET    /api/admin/users          - Список пользователей
GET    /api/admin/users/:id      - Один пользователь
POST   /api/admin/users          - Создать пользователя
PUT    /api/admin/users/:id      - Обновить пользователя
DELETE /api/admin/users/:id      - Удалить пользователя
PUT    /api/admin/users/:id/role - Изменить роль
PUT    /api/admin/users/:id/ban  - Ban/Unban
```

### Blog
```
GET    /api/admin/blog           - Список постов
GET    /api/admin/blog/:id       - Один пост
POST   /api/admin/blog           - Создать пост
PUT    /api/admin/blog/:id       - Обновить пост
DELETE /api/admin/blog/:id       - Удалить пост
POST   /api/admin/blog/:id/image - Загрузить изображение
```

### Dashboard
```
GET /api/admin/dashboard/stats         - Общая статистика
GET /api/admin/dashboard/revenue       - Статистика дохода
GET /api/admin/dashboard/sales-chart   - Данные для графика продаж
GET /api/admin/dashboard/top-products  - Топ продающиеся продукты
```

### Other
```
GET    /api/admin/settings           - Получить настройки
PUT    /api/admin/settings           - Обновить настройки
GET    /api/admin/categories         - Список категорий
POST   /api/admin/categories         - Создать категорию
PUT    /api/admin/categories/:id     - Обновить категорию
DELETE /api/admin/categories/:id     - Удалить категорию
```

## 🔐 Authentication

Все `/api/admin/*` endpoints требуют JWT токен:
```
Authorization: Bearer <token>
```

Токен получается при логине через `/api/auth/login` и хранится в `localStorage.authToken`.

## 🔄 Формат ответов

### Успешный ответ (список с пагинацией):
```json
{
  "data": [...],
  "page": 1,
  "limit": 10,
  "totalPages": 5,
  "totalItems": 50
}
```

### Успешный ответ (один объект):
```json
{
  "id": 1,
  "name": "Product Name",
  "price": 29.99,
  ...
}
```

### Ошибка:
```json
{
  "message": "Error description",
  "status": 400
}
```

## 🚀 Как запустить

### 1. Настройте Backend API URL
В файле `js/config.js`:
```javascript
const ENVIRONMENTS = {
  development: {
    apiUrl: 'https://localhost:5001/api', // ← Ваш backend URL
    ...
  }
};
```

### 2. Настройте CORS на Backend
```csharp
app.UseCors(builder => 
{
    builder
        .WithOrigins("http://127.0.0.1:5500", "http://localhost:5500")
        .AllowAnyMethod()
        .AllowAnyHeader()
        .AllowCredentials();
});
```

### 3. Запустите проект
- Откройте `index.html` через Live Server
- Войдите через `/login.html`
- Перейдите в админ-панель `/admin/`

### 4. Проверка работы
- Откройте Developer Tools (F12)
- Перейдите во вкладку Console - увидите логи API запросов
- Перейдите во вкладку Network - увидите детали запросов

## 📝 Функционал админ-панели

### Dashboard (Главная страница)
- 📊 Статистика: Revenue, Orders, Customers, Products
- 📈 График продаж за последние 7 дней
- 📋 Последние 5 заказов
- 🏆 Топ 5 продающихся продуктов

### Products (Управление продуктами)
- 📜 Список всех продуктов с пагинацией
- 🔍 Поиск по названию
- ✏️ Редактирование продукта
- 🗑️ Удаление продукта
- ➕ Добавление нового продукта (кнопка в header)

### Orders (Управление заказами)
- 📜 Список всех заказов
- 🔄 Изменение статуса заказа (dropdown)
- 👁️ Просмотр деталей заказа
- 🗑️ Удаление заказа

### Users (Управление пользователями)
- 📜 Список всех пользователей
- 👤 Изменение роли (Customer/Admin/Moderator)
- 🚫 Ban/Unban пользователя
- 🗑️ Удаление пользователя

### Blog (Управление блогом)
- 📜 Список всех постов
- ✏️ Редактирование поста
- 🗑️ Удаление поста
- 📝 Статусы: Published / Draft
- ➕ Добавление нового поста

## ⚠️ Важно

1. **Все функции используют реальные API запросы** к backend
2. **Без backend данные не загрузятся** - нужен работающий API
3. **Для тестирования без backend** можно использовать mock данные (см. API_INTEGRATION.md)
4. **CORS должен быть настроен** на backend для работы с frontend

## 🐛 Troubleshooting

### "Failed to load products"
- Проверьте что backend запущен
- Проверьте URL в `js/config.js`
- Проверьте CORS настройки на backend

### "401 Unauthorized"
- Войдите через `/login.html`
- Проверьте что токен сохранен в localStorage

### "Network Error"
- Проверьте firewall/antivirus
- Проверьте что backend доступен по указанному URL
- Проверьте SSL сертификаты (для HTTPS)

## 📧 Контакты

Для вопросов по интеграции смотрите файл `admin/API_INTEGRATION.md`
