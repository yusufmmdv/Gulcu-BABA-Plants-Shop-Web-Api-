# ?? PlantsShop E-Commerce API

**Clean Architecture ASP.NET Core Web API ??? ???????? ????????**

---

## ?? ????? ???????

PlantsShop - ??????????????????? RESTful API ??? ????????-???????? ????????, ????????????? ? ??????????????:
- **.NET 10**
- **Clean Architecture** (Domain ? Application ? Infrastructure ? API)
- **Entity Framework Core 10**
- **ASP.NET Core Identity**
- **JWT Authentication**
- **AutoMapper**
- **FluentValidation**

---

## ??? ???????????

```
PlantsShop/
??? PlantsShop.Domain/          # Entities, Interfaces, Exceptions
??? PlantsShop.Application/     # Services, DTOs, Validators, Mapping
??? PlantsShop.Infrastructure/  # Repositories, DbContext, Middleware
??? PlantsShop.API/            # Controllers, Program.cs
```

---

## ? ????????????? ???????

### ?? Authentication & Authorization
- ? JWT Token Authentication
- ? Role-Based Authorization (Admin, User)
- ? Register User / Register Admin
- ? Login with JWT response
- ? Password validation rules

### ??? Product Management
- ? CRUD operations (Admin only for CUD)
- ? **Pagination & Filtering**
  - Search by name/description
  - Filter by category
  - Filter by price range
  - Sort by name/price/date
- ? Stock management
- ? Active/Inactive products
- ? Product images

### ?? Category Management
- ? CRUD operations
- ? Category-Product relationship

### ?? Shopping Cart
- ? Add to cart
- ? Update quantity
- ? Remove from cart
- ? Clear cart
- ? Stock validation
- ? Price snapshot

### ?? Orders
- ? Create order from cart
- ? Order status management (Pending ? Processing ? Shipped ? Delivered)
- ? Order history for users
- ? Admin order management
- ? Stock reduction on order
- ? Order items with price history

### ?? Wishlist
- ? Add/Remove products
- ? View wishlist
- ? Clear wishlist
- ? Product availability check

### ?? Contact Form
- ? Submit messages (anonymous)
- ? Admin view all messages
- ? Mark as read

### ??? Security & Quality
- ? Global Exception Handling Middleware
- ? Custom Exceptions (NotFoundException, BusinessException)
- ? FluentValidation for all DTOs
- ? CORS configured
- ? Health Checks endpoint

### ??? Database
- ? Seed Roles (Admin, User)
- ? Seed Admin User (admin@plantsshop.com / Admin123!)
- ? Seed Categories (6 categories)
- ? Seed Products (8 test products)
- ? Auto migrations on startup

---

## ?? ?????? ???????

### 1. ???????? Connection String
`src/PlantsShop.API/appsettings.json`:
```json
"ConnectionStrings": {
  "DefaultConnection": "Server=.;Database=PlantsShopDb;Trusted_Connection=True;TrustServerCertificate=True;"
}
```

### 2. ????????? ???????? (????????????? ??? ???????)
??? ???????:
```bash
cd src/PlantsShop.API
dotnet ef database update --project ../PlantsShop.Infrastructure/PlantsShop.Infrastructure.csproj
```

### 3. ????????? API
```bash
cd src/PlantsShop.API
dotnet run
```

### 4. ???????? Swagger UI
```
https://localhost:5001/
```

---

## ?? API Endpoints

### ?? Auth (`/api/auth`)
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/register` | ? | Register new user |
| POST | `/register-admin` | ?? Admin | Register admin |
| POST | `/login` | ? | Login & get JWT token |

### ??? Products (`/api/products`)
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/` | ? | Get all products |
| GET | `/paged?pageNumber=1&pageSize=10` | ? | **Paginated products** |
| GET | `/paged?searchTerm=monstera&categoryId=1&minPrice=10&maxPrice=50&sortBy=price` | ? | **Filtered products** |
| GET | `/{id}` | ? | Get product by ID |
| POST | `/` | ?? Admin | Create product |
| PUT | `/{id}` | ?? Admin | Update product |
| DELETE | `/{id}` | ?? Admin | Delete product |

### ?? Categories (`/api/categories`)
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/` | ? | Get all categories |
| GET | `/{id}` | ? | Get category by ID |
| POST | `/` | ?? Admin | Create category |
| PUT | `/{id}` | ?? Admin | Update category |
| DELETE | `/{id}` | ?? Admin | Delete category |

### ?? Cart (`/api/cart`)
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/` | ?? User | Get my cart |
| POST | `/add` | ?? User | Add product to cart |
| PUT | `/update` | ?? User | Update item quantity |
| DELETE | `/remove/{productId}` | ?? User | Remove item |
| DELETE | `/clear` | ?? User | Clear cart |

### ?? Orders (`/api/orders`)
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/` | ?? User | Create order from cart |
| GET | `/` | ?? User | Get my orders |
| GET | `/{id}` | ?? User | Get order by ID |
| GET | `/all` | ?? Admin | Get all orders |
| PATCH | `/{id}/status` | ?? Admin | Update order status |

### ?? Wishlist (`/api/wishlist`)
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/` | ?? User | Get my wishlist |
| POST | `/add/{productId}` | ?? User | Add to wishlist |
| DELETE | `/remove/{productId}` | ?? User | Remove from wishlist |
| DELETE | `/clear` | ?? User | Clear wishlist |

### ?? Contact (`/api/contact`)
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/` | ? | Send contact message |
| GET | `/` | ?? Admin | Get all messages |
| PATCH | `/{id}/mark-read` | ?? Admin | Mark as read |

### ?? Health Check
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Database health check |

---

## ?? ???????? ??????? ??????

### Admin Account
```json
{
  "email": "admin@plantsshop.com",
  "password": "Admin123!"
}
```

### Test User (???????? ????? `/api/auth/register`)
```json
{
  "email": "user@test.com",
  "password": "User123!"
}
```

---

## ?? ??????? ????????

### 1. Login (???????? JWT)
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@plantsshop.com",
  "password": "Admin123!"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expireAt": "2026-02-28T15:30:00Z"
}
```

### 2. Get Products (Paginated & Filtered)
```http
GET /api/products/paged?pageNumber=1&pageSize=5&searchTerm=plant&categoryId=1&minPrice=10&maxPrice=50&sortBy=price&sortDescending=false
```

### 3. Add to Cart
```http
POST /api/cart/add
Authorization: Bearer {your-token}
Content-Type: application/json

{
  "productId": 1,
  "quantity": 2
}
```

### 4. Create Order
```http
POST /api/orders
Authorization: Bearer {your-token}
Content-Type: application/json

{
  "shippingAddress": "123 Green Street, Plant City, PC 12345",
  "contactPhone": "+1234567890",
  "notes": "Please deliver in the morning"
}
```

### 5. Create Product (Admin)
```http
POST /api/products
Authorization: Bearer {admin-token}
Content-Type: application/json

{
  "name": "Peace Lily",
  "description": "Beautiful white flowering plant",
  "price": 24.99,
  "stock": 30,
  "categoryId": 1,
  "imageUrl": "/images/peace-lily.jpg",
  "isActive": true
}
```

---

## ?? Database Schema

### Core Entities
- **Product** (Id, Name, Description, Price, ImageUrl, Stock, IsActive, CategoryId, CreatedAt, UpdatedAt)
- **Category** (Id, Name)
- **ApplicationUser** (Id, Email, FirstName, LastName, Address, CreatedAt)

### E-Commerce Entities
- **Cart** (Id, UserId, Items, CreatedAt, UpdatedAt)
- **CartItem** (Id, CartId, ProductId, Quantity, PriceAtAdd)
- **Order** (Id, UserId, Items, TotalAmount, Status, OrderDate, ShippingAddress, ContactPhone)
- **OrderItem** (Id, OrderId, ProductId, Quantity, UnitPrice, TotalPrice)
- **Wishlist** (Id, UserId, Items)
- **WishlistItem** (Id, WishlistId, ProductId, AddedAt)
- **ContactMessage** (Id, Name, Email, Subject, Message, IsRead, CreatedAt)

---

## ?? Validation Rules

### Product
- Name: 2-100 chars, required
- Price: > 0
- Stock: >= 0
- CategoryId: > 0

### Register
- Email: valid format
- Password: min 6 chars, uppercase, lowercase, digit

### Order
- ShippingAddress: 10-200 chars
- ContactPhone: valid format

### Contact
- Name: 2-100 chars
- Email: valid format
- Subject: 5-200 chars
- Message: 10-2000 chars

---

## ?? ?????????? ? ????????

? **Clean Architecture**
? **Repository Pattern**
? **Dependency Injection**
? **DTO Pattern**
? **AutoMapper**
? **FluentValidation**
? **Global Exception Handling**
? **JWT Authentication**
? **Role-Based Authorization**
? **Entity Framework Core**
? **LINQ**
? **Async/Await**

---

## ?? ??? ??????????? ??? production

### ? Security
- JWT ? ??????????
- Role-based auth
- Password hashing (Identity)
- CORS ????????

### ? Business Logic
- Complete e-commerce flow (Products ? Cart ? Orders)
- Stock management
- Order status workflow
- Price history preservation

### ? Data Quality
- Pagination ??? ??????? ???????
- Filtering & Sorting
- FluentValidation ??? ???? ??????? ??????
- Global error handling

### ? Developer Experience
- Swagger UI ?? ?????
- Health checks
- Seed data ??? ????????????
- Structured error responses

---

## ?? ?????? ??? CodeAcademy Final Project

### ??????????? (95-100 ??????):

? **Architecture (20%)** - Clean Architecture, ???? ?????????
? **Domain Layer (15%)** - 10 entities ? ??????????? relationships
? **Application Layer (20%)** - Services, DTOs, Validators, Mapping
? **API Layer (15%)** - 6 controllers, RESTful endpoints
? **Security (10%)** - JWT, Roles, Password validation
? **Business Logic (15%)** - Cart ? Order flow, Stock, Wishlist
? **Data Management (5%)** - Pagination, Filtering, Sorting
? **Code Quality (10%)** - Validation, Exception Handling, Logging ready

---

## ?? TODO ??? ??????????? ?????????

### ??????????? (??? 100+ ??????):
- [ ] Serilog ??? structured logging
- [ ] Unit Tests (xUnit + Moq)
- [ ] Product Reviews & Ratings
- [ ] Email notifications ?? ??????
- [ ] Payment integration (Stripe)
- [ ] Admin Dashboard (Blazor/React)
- [ ] User Profile management endpoint
- [ ] Product image upload
- [ ] Discount/Promo codes
- [ ] Blog/Articles

---

## ????? ???????????

**????????? ?????? CodeAcademy**
**????:** 2026

---

## ?? API Support

Health Check: `GET /health`
Swagger UI: `https://localhost:5001/`

---

**?????? ????? ? ??????! ??**
