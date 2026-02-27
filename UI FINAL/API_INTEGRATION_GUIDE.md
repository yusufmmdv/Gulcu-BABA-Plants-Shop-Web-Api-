# API İnteqrasiyası - Təlimat

## İcmal (Overview)

Bu proyektdə hər HTML sə sahifə üçün API integrational ayarlanıb. Bütün API çağırışları `js/api.js` faylında qurulub və müxtəlif sə sahifələr üçün spesifik JavaScript faylları var.

## Fayllar

### 1. **js/api.js** - Əsas API Utility Faylı
- Bütün API funksiyalarını ehtiva edən mərkəzi modul
- CORS headers, auth tokens, error handling quraşdırıb
- Her API endpoint üçün funksiyalar:
  - `API.login(email, password)` - Daxil ol
  - `API.getProfile()` - İstifadəçi profili al
  - `API.getProducts()` - Məhsullar al
  - `API.addToCart()` - Səbətə əlavə et
  - `API.getOrders()` - Sifarişləri al
  - `API.addToWishlist()` - Buraya əlavə et
  - `API.sendContactMessage()` - Məsaj göndər

### 2. **js/login.js** - Login/Qeydiyyat
- Daxil olma formasını işlətir
- Email və passwordu yoxlayır
- Token-i localStorage-də saxlayır
- Uğurluqda profile.html-ə yönəldir

### 3. **js/profile.js** - İstifadəçi Profili
- İstifadəçi məlumatını göstərir
- Sifarişləri yüklər
- Profil redaktə etməyi icazə verir
- Logout funksiyası

### 4. **js/products.js** - Məhsullar Siyahısı
- Bütün məhsulları göstərir
- Axtarış funksiyası
- Filtirə etmə (kategoriya, qiymət)
- Rəylər göstərir

### 5. **js/cart.js** - Alış-Veriş Səbəti
- Səbət məhsullarını göstərir
- Miqdarı dəyişdir
- Yekun hesabla (Subtotal, Shipping, Tax)
- Checkout prosesi

### 6. **js/wishlist.js** - Buraya Əlavələr
- Burayadakı məhsulları göstərir
- Servisdən məhsul çıxarışı
- Buradan səbətə əlavə etə bilər

### 7. **js/contact.js** - Əlaqə Forması
- Mesaj göndərir
- Elektron poçt validasiyası

## API Endpoints

API-niz (`https://localhost:5001/api/`) aşağıdaki endpoints-ləri təmin etməlidir:

```
POST   /auth/login              - Daxil ol
POST   /auth/register           - Qeydiyyat ol
GET    /auth/profile            - Profili al
PUT    /auth/profile            - Profili yenilə

GET    /products                - Bütün məhsullar
GET    /products/:id            - Spesifik məhsul
GET    /products/search?q=      - Axtarış

GET    /cart                    - Səbət al
POST   /cart                    - Səbətə əlavə et
PUT    /cart/:productId         - Miqdarı dəyişdir
DELETE /cart/:productId         - Məhsulu silin
DELETE /cart                    - Bütün səbəti silin

GET    /orders                  - Bütün sifarişlər
GET    /orders/:id              - Spesifik sifariş
POST   /orders                  - Yeni sifariş yarat

GET    /wishlist                - Buraya əlavələr al
POST   /wishlist                - Buraya əlavə et
DELETE /wishlist/:productId     - Buradan çıxar

POST   /contact                 - Məsaj göndər
```

## Quraşdırma

### 1. API URL-i Dəyişdir (əgər lazımdırsa)

[js/api.js](js/api.js) faylının əvvəlində:

```javascript
const API_BASE_URL = 'https://localhost:5001/api';
```

Dəyişdirin:
```javascript
const API_BASE_URL = 'https://your-api-domain.com/api';
```

### 2. HTML Sə Sahifələrdə Data Attributes-lər

Her HTML sə sahifə `data-` attributes ilə qəyd edilib. Məsələn:

**profile.html:**
```html
<h3 data-profile-name>Sarah Green</h3>
<div data-orders-list></div>
<button data-logout-btn>Logout</button>
```

**products.html:**
```html
<div class="product-grid" data-products-grid></div>
<select data-sort-filter></select>
```

**cart.html:**
```html
<div class="cart-items" data-cart-items></div>
<span data-subtotal>₼0.00</span>
<span data-total>₼0.00</span>
<button data-checkout-btn>Checkout</button>
```

## Autentikasiya (Authentication)

Token localStorage-də saxlanılır:
```javascript
// Token saxla
localStorage.setItem('authToken', token);

// Token al
const token = localStorage.getItem('authToken');

// Logout
localStorage.removeItem('authToken');
```

Autentikasiya tələb edən sə sahifələr (profile, cart, wishlist) avtomatik olaraq login.html-ə yönəltəcəklər.

## Xəta Tənzimlənməsi (Error Handling)

```javascript
try {
  const data = await API.getProducts();
  // İşlə...
} catch (error) {
  if (error.status === 401) {
    // Yenidən daxil ol
    window.location.href = '/login.html';
  } else if (error.status === 403) {
    // Icazə yoxdur
    API.showNotification('Sizin bu əməliyyatı etmək icazəniz yoxdur', 'error');
  } else {
    // Digər xətalar
    API.showNotification(error.message, 'error');
  }
}
```

## Bildirişlər (Notifications)

```javascript
// Müvəffəqiyyət
API.showNotification('Mesaj!', 'success');

// Xəta
API.showNotification('Xəta!', 'error');

// Uyarı
API.showNotification('Uyarı!', 'warning');

// Məlumat
API.showNotification('Məlumat!', 'info');
```

## Backend Cavab Formatı (Expected Response Format)

### Login Response:
```json
{
  "token": "jwt-token-here",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

### Products Response:
```json
[
  {
    "id": 1,
    "name": "Fiddle Leaf Fig",
    "description": "Beautiful indoor tree",
    "price": 45.00,
    "image": "url-to-image",
    "rating": 4.5,
    "discount": 10
  }
]
```

### Cart Response:
```json
{
  "id": 1,
  "items": [
    {
      "id": 1,
      "productId": 1,
      "name": "Plant Name",
      "price": 45.00,
      "quantity": 1,
      "image": "url"
    }
  ],
  "totalAmount": 169.00
}
```

## CORS Məsələsi (CORS Issue)

Əgər CORS xətası əldə edirsəniz, backend-də CORS-u aktivləşdirməli olacaqsınız:

**.NET Backend (Program.cs):**
```csharp
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", builder =>
    {
        builder
            .AllowAnyOrigin()
            .AllowAnyMethod()
            .AllowAnyHeader();
    });
});

app.UseCors("AllowFrontend");
```

## Test Etmə

1. **Login-ə Git:** [login.html](../public/login.html)
2. **Parola daxil et:** credentials
3. **Profile-ə Bax:** [profile.html](../public/profile.html)
4. **Məhsulları Gör:** [products.html](../public/products.html)
5. **Səbətə Əlavə Et:**products-də "Add to Cart" düyməsini sıx
6. **Səbətə Bax:** [cart.html](../public/cart.html)

## Faydalı Links

- API Base: `https://localhost:5001/api`
- Swagger UI: `https://localhost:5001/` (əgər konfigurasiya edilbsə)
- Health Check: `https://localhost:5001/health`

## Problemin Həlli (Troubleshooting)

### Problem: "API undefined" xətası
**Həll:** Əmin ol ki, `js/api.js` hər sə sahifədə yüklənib

### Problem: Token işləmir
**Həll:** Local Storage-da token-i yoxla:
```javascript
console.log(localStorage.getItem('authToken'));
```

### Problem: CORS xətası
**Həll:** Backend-də CORS-u aktivləşdir

### Problem: 401 Unauthorized
**Həll:** Token-i yenilə, login-ə qay

---

**Əgər hər hansı sual varsa, xahiş edirim soruş!** 🌱
