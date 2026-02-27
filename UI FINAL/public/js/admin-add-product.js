/**
 * Admin Add Product Page
 * Handles product creation form
 */

let uploadedImageFile = null;

// Initialize page
document.addEventListener('DOMContentLoaded', () => {
  initAdminPage();
  setupFormHandlers();
  loadCategories();
});

// Setup form event handlers
function setupFormHandlers() {
  const form = document.querySelector('form');
  const uploadZone = document.querySelector('.upload-zone');
  
  if (form) {
    form.addEventListener('submit', handleFormSubmit);
  }
  
  if (uploadZone) {
    setupImageUpload(uploadZone);
  }
}

// Load categories from API
async function loadCategories() {
  try {
    const categories = await adminGetCategories();
    if (categories && categories.length > 0) {
      populateCategorySelect(categories);
    }
  } catch (error) {
    console.error('Failed to load categories:', error);
    // Keep default categories if API fails
  }
}

// Populate category dropdown
function populateCategorySelect(categories) {
  const categorySelect = document.getElementById('category');
  if (!categorySelect) return;
  
  // Clear existing options except placeholder
  categorySelect.innerHTML = '<option value="" disabled selected>Select category</option>';
  
  categories.forEach(category => {
    const option = document.createElement('option');
    option.value = category.id || category.name;
    option.textContent = category.name;
    categorySelect.appendChild(option);
  });
}

// Setup image upload
function setupImageUpload(uploadZone) {
  // Create hidden file input
  const fileInput = document.createElement('input');
  fileInput.type = 'file';
  fileInput.accept = 'image/png, image/jpeg, image/jpg';
  fileInput.style.display = 'none';
  document.body.appendChild(fileInput);
  
  // Click to upload
  uploadZone.addEventListener('click', () => {
    fileInput.click();
  });
  
  // Handle file selection
  fileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
      handleImageFile(file, uploadZone);
    }
  });
  
  // Drag and drop
  uploadZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadZone.style.borderColor = '#3a8f5c';
    uploadZone.style.backgroundColor = '#f0fdf4';
  });
  
  uploadZone.addEventListener('dragleave', () => {
    uploadZone.style.borderColor = '';
    uploadZone.style.backgroundColor = '';
  });
  
  uploadZone.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadZone.style.borderColor = '';
    uploadZone.style.backgroundColor = '';
    
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      handleImageFile(file, uploadZone);
    }
  });
}

// Handle image file
function handleImageFile(file, uploadZone) {
  // Validate file size (5MB max)
  if (file.size > 5 * 1024 * 1024) {
    showError('Image size must be less than 5MB');
    return;
  }
  
  // Validate file type
  if (!['image/png', 'image/jpeg', 'image/jpg'].includes(file.type)) {
    showError('Only PNG and JPG images are allowed');
    return;
  }
  
  uploadedImageFile = file;
  
  // Show preview
  const reader = new FileReader();
  reader.onload = (e) => {
    uploadZone.innerHTML = `
      <img src="${e.target.result}" alt="Preview" style="max-width: 100%; max-height: 200px; border-radius: 8px;">
      <span class="upload-text" style="margin-top: 12px;">Click to change image</span>
    `;
  };
  reader.readAsDataURL(file);
}

// Handle form submission
async function handleFormSubmit(e) {
  e.preventDefault();
  
  // Get form data
  const formData = {
    name: document.getElementById('name').value.trim(),
    description: document.getElementById('description').value.trim(),
    price: parseFloat(document.getElementById('price').value),
    stock: parseInt(document.getElementById('stock').value),
    category: document.getElementById('category').value,
    status: document.getElementById('status').value
  };
  
  // Validate form
  if (!validateForm(formData)) {
    return;
  }
  
  try {
    showLoading('Creating product...');
    
    // Create product
    const product = await adminCreateProduct(formData);
    
    // Upload image if provided
    if (uploadedImageFile && product.id) {
      try {
        await adminUploadProductImage(product.id, uploadedImageFile);
      } catch (imageError) {
        console.error('Failed to upload image:', imageError);
        showError('Product created but image upload failed');
      }
    }
    
    showSuccess('Product created successfully!');
    
    // Redirect to products list after 1.5 seconds
    setTimeout(() => {
      window.location.href = 'manage-products.html';
    }, 1500);
    
  } catch (error) {
    console.error('Failed to create product:', error);
    showError(error.message || 'Failed to create product');
  }
}

// Validate form data
function validateForm(formData) {
  if (!formData.name) {
    showError('Product name is required');
    return false;
  }
  
  if (!formData.description) {
    showError('Product description is required');
    return false;
  }
  
  if (isNaN(formData.price) || formData.price < 0) {
    showError('Please enter a valid price');
    return false;
  }
  
  if (isNaN(formData.stock) || formData.stock < 0) {
    showError('Please enter a valid stock quantity');
    return false;
  }
  
  if (!formData.category) {
    showError('Please select a category');
    return false;
  }
  
  return true;
}
