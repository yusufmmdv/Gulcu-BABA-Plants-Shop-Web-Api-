// Products Management Page Logic
let currentPage = 1;
let totalPages = 1;
const itemsPerPage = 10;

document.addEventListener('DOMContentLoaded', function() {
  initAdminPage();
  loadProducts();
  setupEventListeners();
});

// Setup event listeners
function setupEventListeners() {
  // Search functionality
  const searchInput = document.querySelector('.search-box input');
  if (searchInput) {
    searchInput.addEventListener('input', debounce(handleSearch, 500));
  }
  
  // Pagination
  const prevBtn = document.querySelector('.pagination button:first-child');
  const nextBtn = document.querySelector('.pagination button:last-child');
  
  if (prevBtn) prevBtn.addEventListener('click', () => changePage(-1));
  if (nextBtn) nextBtn.addEventListener('click', () => changePage(1));
}

// Load products from API
async function loadProducts(filters = {}) {
  try {
    showLoading('products-table-body');
    
    const response = await adminGetProducts(currentPage, itemsPerPage, filters);
    const products = response.data || response;
    totalPages = response.totalPages || 1;
    
    renderProducts(products);
    updatePaginationButtons();
  } catch (error) {
    showError('Failed to load products: ' + error.message, 'products-table-body');
  }
}

// Render products table
function renderProducts(products) {
  const tbody = document.querySelector('tbody');
  if (!tbody) return;
  
  if (!products || products.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" style="text-align:center">No products found</td></tr>';
    return;
  }
  
  tbody.innerHTML = products.map(product => `
    <tr data-product-id="${product.id}">
      <td>
        <div class="product-thumb">
          <img src="${product.imageUrl || 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=80&h=80&fit=crop'}" 
               alt="${product.name}">
        </div>
      </td>
      <td class="td-bold">${product.name}</td>
      <td class="hide-md">${product.categoryName || 'Uncategorized'}</td>
      <td>${formatCurrency(product.price)}</td>
      <td class="hide-sm">${product.stock || 0}</td>
      <td>
        <span class="badge ${product.stock > 0 ? 'badge-success' : 'badge-danger'}">
          ${product.stock > 0 ? 'In Stock' : 'Out of Stock'}
        </span>
      </td>
      <td class="td-actions">
        <button class="btn-icon" onclick="editProduct(${product.id})" aria-label="Edit">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
        </button>
        <button class="btn-icon" onclick="deleteProduct(${product.id}, '${product.name}')" aria-label="Delete">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
        </button>
      </td>
    </tr>
  `).join('');
}

// Edit product
function editProduct(productId) {
  window.location.href = `manage-edit-product.html?id=${productId}`;
}

// Delete product
async function deleteProduct(productId, productName) {
  if (!confirmDelete(productName)) return;
  
  try {
    await adminDeleteProduct(productId);
    showSuccess(`Product "${productName}" deleted successfully`);
    loadProducts();
  } catch (error) {
    showError('Failed to delete product: ' + error.message);
  }
}

// Handle search
function handleSearch(event) {
  const query = event.target.value;
  loadProducts({ search: query });
}

// Change page
function changePage(direction) {
  const newPage = currentPage + direction;
  if (newPage < 1 || newPage > totalPages) return;
  
  currentPage = newPage;
  loadProducts();
}

// Update pagination buttons
function updatePaginationButtons() {
  const prevBtn = document.querySelector('.pagination button:first-child');
  const nextBtn = document.querySelector('.pagination button:last-child');
  const pageNums = document.querySelectorAll('.pagination-num');
  
  if (prevBtn) prevBtn.disabled = currentPage === 1;
  if (nextBtn) nextBtn.disabled = currentPage === totalPages;
  
  // Update page numbers
  pageNums.forEach((btn, index) => {
    btn.textContent = index + 1;
    btn.classList.toggle('active', index + 1 === currentPage);
  });
}

