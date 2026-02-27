# Admin Panel API Integration Guide

## Связь админ-панели с backend API

### Установленные файлы:

1. **`js/admin-api.js`** - Основной API клиент со всеми функциями для работы с backend
2. **`js/admin-dashboard.js`** - Логика страницы дашборда
3. **`js/admin-products.js`** - Управление продуктами
4. **`js/admin-orders.js`** - Управление заказами
5. **`js/admin-users.js`** - Управление пользователями
6. **`js/admin-blog.js`** - Управление блогом

### Backend API Endpoints

Админ-панель ожидает следующие endpoints на backend:

#### Products
- `GET /api/admin/products?page=1&limit=10` - Список продуктов
- `GET /api/admin/products/:id` - Один продукт
- `POST /api/admin/products` - Создать продукт
- `PUT /api/admin/products/:id` - Обновить продукт
- `DELETE /api/admin/products/:id` - Удалить продукт
- `POST /api/admin/products/:id/image` - Загрузить картинку

#### Orders
- `GET /api/admin/orders?page=1&limit=10&status=pending` - Список заказов
- `GET /api/admin/orders/:id` - Один заказ
- `PUT /api/admin/orders/:id/status` - Обновить статус
- `DELETE /api/admin/orders/:id` - Удалить заказ
- `GET /api/admin/orders/stats` - Статистика заказов

#### Users
- `GET /api/admin/users?page=1&limit=10` - Список пользователей
- `GET /api/admin/users/:id` - Один пользователь
- `POST /api/admin/users` - Создать пользователя
- `PUT /api/admin/users/:id` - Обновить пользователя
- `DELETE /api/admin/users/:id` - Удалить пользователя
- `PUT /api/admin/users/:id/role` - Изменить роль
- `PUT /api/admin/users/:id/ban` - Забанить/разбанить

#### Blog
- `GET /api/admin/blog?page=1&limit=10` - Список постов
- `GET /api/admin/blog/:id` - Один пост
- `POST /api/admin/blog` - Создать пост
- `PUT /api/admin/blog/:id` - Обновить пост
- `DELETE /api/admin/blog/:id` - Удалить пост
- `POST /api/admin/blog/:id/image` - Загрузить картинку

#### Dashboard
- `GET /api/admin/dashboard/stats` - Общая статистика
- `GET /api/admin/dashboard/revenue?period=month` - Статистика дохода
- `GET /api/admin/dashboard/sales-chart?days=7` - Данные для графика
- `GET /api/admin/dashboard/top-products?limit=5` - Топ продукты

#### Settings & Categories
- `GET /api/admin/settings` - Получить настройки
- `PUT /api/admin/settings` - Обновить настройки
- `GET /api/admin/categories` - Список категорий
- `POST /api/admin/categories` - Создать категорию
- `PUT /api/admin/categories/:id` - Обновить категорию
- `DELETE /api/admin/categories/:id` - Удалить категорию

### Формат ответов API

#### Успешный ответ (список с пагинацией):
```json
{
  "data": [...],
  "page": 1,
  "limit": 10,
  "totalPages": 5,
  "totalItems": 50
}
```

#### Успешный ответ (один элемент):
```json
{
  "id": 1,
  "name": "Product Name",
  ...
}
```

#### Ошибка:
```json
{
  "message": "Error description",
  "status": 400
}
```

### Настройка API URL

Измените URL в файле `js/api.js`:

```javascript
const API_BASE_URL = 'https://localhost:5001/api'; // Ваш backend URL
```

Или в `js/config.js`:

```javascript
const ENVIRONMENTS = {
  development: {
    apiUrl: 'https://localhost:5001/api',
    ...
  }
};
```

### Аутентификация

Все запросы к `/api/admin/*` endpoints требуют токен авторизации:

```
Authorization: Bearer <token>
```

Токен автоматически добавляется из `localStorage.authToken`.

### Подключение скриптов в HTML

Добавьте в каждый HTML файл админ-панели:

```html
<!-- В конце body, перед закрывающим тегом -->
<script src="../js/config.js"></script>
<script src="../js/api.js"></script>
<script src="../js/admin-api.js"></script>

<!-- Специфичный файл для страницы -->
<script src="../js/admin-dashboard.js"></script> <!-- для dashboard.html -->
<script src="../js/admin-products.js"></script>  <!-- для manage-products.html -->
<script src="../js/admin-orders.js"></script>    <!-- для manage-orders.html -->
<script src="../js/admin-users.js"></script>     <!-- для manage-users.html -->
<script src="../js/admin-blog.js"></script>      <!-- для manage-blog.html -->
```

### Тестирование без backend

Если backend еще не готов, можно создать mock данные:

```javascript
// В начале admin-api.js добавьте:
const USE_MOCK_DATA = true; // false когда backend готов

async function adminGetProducts(page, limit, filters) {
  if (USE_MOCK_DATA) {
    return {
      data: [
        { id: 1, name: 'Test Product', price: 29.99, stock: 10 },
        // ... больше тестовых данных
      ],
      totalPages: 1
    };
  }
  
  // Реальный API call
  return apiCall(`/admin/products?page=${page}&limit=${limit}`);
}
```

### CORS настройки на backend

Backend должен разрешать запросы с frontend:

```csharp
// В Startup.cs или Program.cs
app.UseCors(builder => 
{
    builder
        .WithOrigins("http://127.0.0.1:5500", "http://localhost:5500") // Live Server URLs
        .AllowAnyMethod()
        .AllowAnyHeader()
        .AllowCredentials();
});
```

### Проверка работы

1. Откройте браузер Developer Tools (F12)
2. Перейдите на страницу админ-панели
3. В консоли вы увидите логи API запросов
4. Проверьте вкладку Network для деталей запросов

### Troubleshooting

**Ошибка CORS:**
- Настройте CORS на backend
- Проверьте URL в config.js

**401 Unauthorized:**
- Войдите через /login.html
- Проверьте что токен сохранен в localStorage

**404 Not Found:**
- Проверьте что endpoint существует на backend
- Проверьте правильность URL

**Network Error:**
- Убедитесь что backend запущен
- Проверьте firewall/antivirus настройки
