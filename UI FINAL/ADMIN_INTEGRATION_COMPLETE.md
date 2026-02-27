# ?? ADMIN PANEL INTEGRATION - COMPLETE GUIDE

## ? WHAT'S BEEN DONE

### Backend API Endpoints (Already Working):
1. ? **Products**
   - GET `/api/products` - Get all products
   - GET `/api/products/{id}` - Get single product
   - POST `/api/products` - Create product (Admin only)
   - PUT `/api/products/{id}` - Update product (Admin only)
   - DELETE `/api/products/{id}` - Delete product (Admin only)
   - GET `/api/products/paged` - Get products with pagination

2. ? **Categories**
   - GET `/api/categories` - Get all categories
   - GET `/api/categories/{id}` - Get single category
   - POST `/api/categories` - Create category (Admin only)
   - PUT `/api/categories/{id}` - Update category (Admin only)
   - DELETE `/api/categories/{id}` - Delete category (Admin only)

3. ? **Orders**
   - GET `/api/orders` - Get all orders (Admin only)
   - GET `/api/orders/user` - Get user's orders
   - GET `/api/orders/{id}` - Get single order
   - POST `/api/orders` - Create order from cart
   - PUT `/api/orders/{id}/status` - Update order status (Admin only)

4. ? **Cart**
   - GET `/api/cart` - Get user's cart
   - POST `/api/cart/items` - Add item to cart
   - PUT `/api/cart/items/{id}` - Update cart item
   - DELETE `/api/cart/items/{id}` - Remove from cart
   - DELETE `/api/cart/clear` - Clear cart

5. ? **Wishlist**
   - GET `/api/wishlist` - Get user's wishlist
   - POST `/api/wishlist/items` - Add to wishlist
   - DELETE `/api/wishlist/items/{id}` - Remove from wishlist
   - DELETE `/api/wishlist/clear` - Clear wishlist

6. ? **Contact**
   - POST `/api/contact` - Send contact message
   - GET `/api/contact` - Get all messages (Admin only)
   - PUT `/api/contact/{id}/read` - Mark as read (Admin only)

7. ? **Auth**
   - POST `/api/auth/login` - Login (returns token + roles)
   - POST `/api/auth/register` - Register
   - POST `/api/auth/register-admin` - Register admin (Admin only)

### Frontend Updates:
1. ? Updated `js/login.js` - Role-based redirect
2. ? Updated `js/admin-api.js` - Correct API endpoints
3. ? Updated `login.html` - Added missing script tags
4. ? Created `admin-api-updated.js` - Full API integration

---

## ?? HOW TO USE ADMIN PANEL

### Step 1: Start Backend
```powershell
cd "C:\Users\gudtr\Desktop\FINAL PROJECT\PlasntsShop\src\PlantsShop.API"
dotnet run
```

### Step 2: Login as Admin
1. Open: `C:\Users\gudtr\Desktop\UI FINAL\login.html`
2. Login:
   - Email: `admin@plantsshop.com`
   - Password: `Admin123!`
3. You will be redirected to `/admin/dashboard.html`

### Step 3: Manage Content

#### ?? Products Management
**URL:** `admin/manage-products.html`

**Features:**
- ? View all products with pagination
- ? Search products
- ? Add new product
- ? Edit existing product
- ? Delete product
- ? View stock status

**Add Product:**
1. Click "Add Product" button
2. Fill form:
   - Name (required)
   - Description
   - Price (required)
   - Category (select from dropdown)
   - Image URL
   - Stock quantity
   - Is Active (checkbox)
3. Click "Save"

**Edit Product:**
1. Click pencil icon on product row
2. Modify fields
3. Click "Update"

**Delete Product:**
1. Click trash icon on product row
2. Confirm deletion

#### ?? Categories Management
**URL:** `admin/manage-categories.html` (if exists)

**Features:**
- View all categories
- Add new category
- Edit category
- Delete category

#### ?? Orders Management
**URL:** `admin/manage-orders.html`

**Features:**
- ? View all orders
- ? View order details
- ? Update order status:
  - Pending (0)
  - Processing (1)
  - Shipped (2)
  - Delivered (3)
  - Cancelled (4)

**Update Order Status:**
1. Find order in list
2. Click "Update Status" button
3. Select new status
4. Click "Save"

#### ?? Contact Messages
**URL:** Via dashboard or contact section

**Features:**
- View all contact messages
- Mark as read
- View sender details

#### ?? Dashboard
**URL:** `admin/dashboard.html`

**Shows:**
- Total products
- Total orders
- Total revenue
- Pending orders
- Recent orders
- Low stock alerts
- Unread messages

---

## ?? TECHNICAL DETAILS

### Authentication Flow
1. User logs in ? receives JWT token + roles
2. Token stored in `localStorage.authToken`
3. User data stored in `localStorage.userData` with roles
4. Every API call includes: `Authorization: Bearer {token}`
5. If 401 ? auto-redirect to login

### API Response Format

**Success Response:**
```json
{
  "success": true,
  "data": { ... },
  "message": "Success"
}
```

**Or direct data:**
```json
[
  { "id": 1, "name": "Product 1", ... }
]
```

**Error Response:**
```json
{
  "success": false,
  "message": "Error message",
  "errors": ["Error 1", "Error 2"]
}
```

### Product Data Structure
```json
{
  "id": 1,
  "name": "Monstera Deliciosa",
  "description": "Beautiful tropical plant",
  "price": 29.99,
  "categoryId": 1,
  "categoryName": "Indoor Plants",
  "imageUrl": "https://example.com/image.jpg",
  "stock": 15,
  "isActive": true,
  "createdAt": "2026-01-01T00:00:00",
  "updatedAt": "2026-01-01T00:00:00"
}
```

### Order Data Structure
```json
{
  "id": 1,
  "userId": "abc-123",
  "totalAmount": 89.97,
  "status": 0,
  "shippingAddress": "123 Main St",
  "phoneNumber": "+994501234567",
  "createdAt": "2026-01-01T00:00:00",
  "items": [
    {
      "id": 1,
      "productId": 1,
      "productName": "Monstera",
      "quantity": 2,
      "unitPrice": 29.99,
      "totalPrice": 59.98
    }
  ]
}
```

---

## ?? TROUBLESHOOTING

### Problem: Can't add/edit/delete products

**Check 1:** Are you logged in as Admin?
```javascript
// In browser console:
JSON.parse(localStorage.getItem('userData'))
// Should show: { roles: ["Admin"], ... }
```

**Check 2:** Is token valid?
```javascript
// In browser console:
localStorage.getItem('authToken')
// Should show long JWT string
```

**Check 3:** Check Network tab (F12)
- Look for 401 Unauthorized ? Re-login
- Look for 403 Forbidden ? Not admin
- Look for 400 Bad Request ? Validation error

### Problem: Products not loading

**Check:**
1. Backend is running (`https://localhost:5001`)
2. Console for errors (F12)
3. Network tab shows request to `/api/products/paged`
4. Check response in Network tab

### Problem: "API is not defined" error

**Solution:** Make sure scripts are loaded in correct order:
```html
<script src="../js/config.js"></script>
<script src="../js/api.js"></script>
<script src="../js/admin-api.js"></script>
<script src="../js/admin.js"></script>
<script src="../js/admin-products.js"></script>
```

---

## ?? FILES STRUCTURE

```
UI FINAL/
??? admin/
?   ??? dashboard.html          ? Admin dashboard
?   ??? manage-products.html    ? Products CRUD
?   ??? manage-orders.html      ? Orders management
?   ??? manage-blog.html        ? Blog (not implemented in backend)
?   ??? manage-users.html       ? User management (future)
??? js/
?   ??? config.js               ? API configuration
?   ??? api.js                  ? Base API functions
?   ??? admin-api.js            ? ? UPDATED - Admin API calls
?   ??? admin.js                ? Admin utilities
?   ??? admin-products.js       ? ? UPDATED - Products page logic
?   ??? admin-orders.js         ? Orders page logic
?   ??? admin-dashboard.js      ? Dashboard logic
?   ??? login.js                ? ? UPDATED - Login with role redirect
??? login.html                  ? ? UPDATED - Has all scripts
```

---

## ? TESTING CHECKLIST

Before using admin panel:

- [ ] Backend running on `https://localhost:5001`
- [ ] Swagger accessible at `https://localhost:5001`
- [ ] Admin user exists (email: `admin@plantsshop.com`)
- [ ] SSL certificate accepted in browser
- [ ] Can login successfully
- [ ] Redirected to `/admin/dashboard.html` after login
- [ ] Can see products list
- [ ] Can add new product
- [ ] Can edit product
- [ ] Can delete product
- [ ] Can see orders
- [ ] Can update order status

---

## ?? NEXT STEPS

### What Works Now:
? Login with role-based redirect  
? Products CRUD  
? Categories CRUD  
? Orders viewing and status update  
? Contact messages viewing  
? Dashboard statistics  

### Not Implemented (Backend Missing):
? Blog management - need to add Blog entity + endpoints  
? User management - need admin endpoints for user CRUD  
? Analytics/Reports - need reporting endpoints  
? Image upload - currently using URLs only  

### To Implement Blog:
1. Create `Blog.cs` entity in Domain
2. Create `BlogDto.cs` in Application
3. Create `BlogRepository` in Infrastructure
4. Create `BlogService` in Application
5. Create `BlogController` in API
6. Update admin-api.js with blog endpoints
7. Test with admin-blog.html

---

## ?? SUPPORT

If something doesn't work:
1. Check browser Console (F12) for errors
2. Check Network tab for failed requests
3. Verify backend is running
4. Check localStorage has valid token
5. Re-login if token expired

---

**Last Updated:** 2026-02-21  
**Version:** 3.0 - Full Admin Integration
