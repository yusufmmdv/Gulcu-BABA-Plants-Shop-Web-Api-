// Products Management Page Logic
let currentPage = 1;
let totalPages = 1;
const itemsPerPage = 10;
let allCategories = [];

function resolveImageUrl(url) {
  if (!url) return '';
  if (url.startsWith('http')) return url;
  return 'http://localhost:5000' + url;
}

document.addEventListener('DOMContentLoaded', async function () {
  initAdminPage();
  await loadCategories();
  await loadProducts();
  setupProductEventListeners();
});

function setupProductEventListeners() {
  const searchInput = document.querySelector('.search-box input');
  if (searchInput) {
    searchInput.addEventListener('input', debounce(function () {
      currentPage = 1;
      loadProducts();
    }, 400));
  }
}

async function loadCategories() {
  try {
    const cats = await adminGetCategories();
    allCategories = Array.isArray(cats) ? cats : [];
  } catch (e) {
    allCategories = [];
  }
}

async function loadProducts() {
  const tbody = document.getElementById('products-table-body');
  if (!tbody) return;
  tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:20px">Loading...</td></tr>';

  try {
    const searchInput = document.querySelector('.search-box input');
    const searchVal = searchInput ? searchInput.value.trim() : '';
    const filters = searchVal ? { search: searchVal } : {};
    const result = await adminGetProducts(currentPage, itemsPerPage, filters);
    const products = result.data || [];
    totalPages = result.totalPages || 1;

    updatePaginationInfo(result.totalCount || products.length);

    if (products.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:20px;color:var(--muted-fg)">No products found</td></tr>';
      return;
    }

    tbody.innerHTML = products.map(p => `
      <tr>
        <td>
          <div class="product-thumb">
            <img src="${resolveImageUrl(p.imageUrl)}" alt="${p.name || ''}" onerror="this.style.display='none'">
          </div>
        </td>
        <td class="td-bold">${p.name || ''}</td>
        <td class="hide-md td-muted">${p.categoryName || '—'}</td>
        <td class="td-bold">$${parseFloat(p.price || 0).toFixed(2)}</td>
        <td class="hide-sm td-muted">${p.stock ?? 0}</td>
        <td><span class="badge ${p.isActive ? 'badge-active' : 'badge-inactive'}">${p.isActive ? 'Active' : 'Inactive'}</span></td>
        <td style="text-align:right">
          <div class="actions-row">
            <button class="btn-icon" title="Edit" onclick="openProductEditModal(${p.id})">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            </button>
            <button class="btn-icon btn-icon-danger" title="Delete" onclick="deleteProduct(${p.id}, '${(p.name || '').replace(/'/g, "\\'")}')">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
            </button>
          </div>
        </td>
      </tr>
    `).join('');
  } catch (e) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;padding:20px;color:var(--destructive)">Error: ${e.message}</td></tr>`;
  }
}

function updatePaginationInfo(total) {
  let bar = document.getElementById('products-page-bar');
  if (!bar) {
    const card = document.querySelector('.card.card-shadow') || document.querySelector('.card');
    if (card) {
      bar = document.createElement('div');
      bar.id = 'products-page-bar';
      bar.style.cssText = 'display:flex;align-items:center;justify-content:space-between;padding:1rem 1.25rem;border-top:1px solid var(--border);font-size:0.875rem;color:var(--muted-fg);';
      bar.innerHTML = `
        <span id="products-page-info"></span>
        <div style="display:flex;gap:0.5rem;">
          <button id="products-prev-btn" class="btn btn-sm" style="background:var(--card);border:1px solid var(--border);" onclick="changeProductPage(-1)">Previous</button>
          <button id="products-next-btn" class="btn btn-sm" style="background:var(--card);border:1px solid var(--border);" onclick="changeProductPage(1)">Next</button>
        </div>
      `;
      card.appendChild(bar);
    }
  }
  const info = document.getElementById('products-page-info');
  if (info) info.textContent = `Page ${currentPage} of ${totalPages} (${total} total)`;
  const prev = document.getElementById('products-prev-btn');
  const next = document.getElementById('products-next-btn');
  if (prev) prev.disabled = currentPage <= 1;
  if (next) next.disabled = currentPage >= totalPages;
}

function changeProductPage(dir) {
  const next = currentPage + dir;
  if (next < 1 || next > totalPages) return;
  currentPage = next;
  loadProducts();
}

// Edit modal
function buildProductEditModal() {
  if (document.getElementById('product-edit-modal')) return;
  const modal = document.createElement('div');
  modal.id = 'product-edit-modal';
  modal.style.cssText = 'display:none;position:fixed;inset:0;background:rgba(0,0,0,0.5);z-index:9999;align-items:center;justify-content:center;';
  modal.innerHTML = `
    <div style="background:var(--card);border-radius:var(--radius);padding:1.5rem;width:90%;max-width:600px;max-height:90vh;overflow-y:auto;">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:1.25rem;">
        <h2 style="font-size:1.125rem;font-weight:600;">Edit Product</h2>
        <button onclick="closeProductEditModal()" class="btn-icon">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>
      <form id="product-edit-form">
        <input type="hidden" id="pedit-id">

        <div class="form-group">
          <label>Product Name *</label>
          <input class="form-input form-input-sm" type="text" id="pedit-name" required>
        </div>
        <div class="form-group">
          <label>Description</label>
          <textarea class="form-textarea" id="pedit-description" rows="3"></textarea>
        </div>
        <div class="form-grid form-grid-2">
          <div class="form-group">
            <label>Price ($) *</label>
            <input class="form-input form-input-sm" type="number" step="0.01" id="pedit-price" required>
          </div>
          <div class="form-group">
            <label>Stock</label>
            <input class="form-input form-input-sm" type="number" id="pedit-stock" min="0">
          </div>
        </div>
        <div class="form-group">
          <label>Category *</label>
          <select class="form-select" id="pedit-category"></select>
        </div>

        <div class="form-group">
          <label>Image</label>
          <input type="hidden" id="pedit-imageUrl">
          <div id="pedit-upload-zone" style="border:2px dashed var(--border);border-radius:var(--radius);padding:1rem;text-align:center;cursor:pointer;transition:border-color 0.2s,background 0.2s;background:var(--bg);">
            <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="color:var(--muted-fg);margin-bottom:0.35rem;"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
            <p style="margin:0 0 0.2rem;font-size:0.8125rem;font-weight:500;">Click to upload or drag & drop</p>
            <p style="margin:0;font-size:0.75rem;color:var(--muted-fg);">JPG, PNG, WEBP — max 5 MB</p>
            <input type="file" id="pedit-file-input" accept=".jpg,.jpeg,.png,.webp" style="display:none;">
          </div>
          <div id="pedit-image-preview" style="display:none;margin-top:0.625rem;border:1px solid var(--border);border-radius:var(--radius);overflow:hidden;">
            <img id="pedit-preview-img" src="" alt="Preview" style="width:100%;max-height:180px;object-fit:cover;display:block;">
            <div style="padding:0.4rem 0.75rem;display:flex;align-items:center;justify-content:space-between;background:var(--card);border-top:1px solid var(--border);">
              <span id="pedit-preview-label" style="font-size:0.75rem;color:var(--muted-fg);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:75%;"></span>
              <button type="button" id="pedit-remove-image" style="font-size:0.75rem;color:#dc2626;background:none;border:none;cursor:pointer;padding:0;">? Remove</button>
            </div>
          </div>
          <div id="pedit-upload-status" style="display:none;margin-top:0.4rem;font-size:0.8125rem;"></div>
          <details style="margin-top:0.625rem;">
            <summary style="font-size:0.8125rem;color:var(--muted-fg);cursor:pointer;user-select:none;">Or paste image URL</summary>
            <input class="form-input form-input-sm" type="text" id="pedit-imageUrl-text" placeholder="https://... or /uploads/image.jpg" style="margin-top:0.5rem;">
          </details>
        </div>

        <fieldset style="border:1px solid var(--border);border-radius:var(--radius);padding:0.75rem 1rem;margin-bottom:1rem;">
          <legend style="font-size:0.875rem;font-weight:600;padding:0 0.5rem;">Plant Care Guide</legend>
          <div class="form-grid form-grid-2">
            <div class="form-group">
              <label>Light Requirement</label>
              <select class="form-select" id="pedit-careLight">
                <option value="">— Select —</option>
                <option value="Bright Indirect">Bright Indirect</option>
                <option value="Low Light">Low Light</option>
                <option value="Direct Sun">Direct Sun</option>
              </select>
            </div>
            <div class="form-group">
              <label>Difficulty</label>
              <select class="form-select" id="pedit-careDifficulty">
                <option value="">— Select —</option>
                <option value="Easy">Easy</option>
                <option value="Moderate">Moderate</option>
                <option value="Hard">Hard</option>
              </select>
            </div>
          </div>
          <div class="form-grid form-grid-2">
            <div class="form-group" style="margin-bottom:0;">
              <label>Water</label>
              <input class="form-input form-input-sm" type="text" id="pedit-careWater" placeholder="e.g. Weekly">
            </div>
            <div class="form-group" style="margin-bottom:0;">
              <label>Temperature</label>
              <input class="form-input form-input-sm" type="text" id="pedit-careTemperature" placeholder="e.g. 60-75°F">
            </div>
          </div>
          <div class="form-group" style="margin-top:0.75rem;margin-bottom:0;">
            <label>Size</label>
            <select class="form-select" id="pedit-size">
              <option value="">— Select —</option>
              <option value="Small">Small (4"-6")</option>
              <option value="Medium">Medium (8"-10")</option>
              <option value="Large">Large (12"+)</option>
            </select>
          </div>
        </fieldset>

        <div style="display:flex;align-items:center;gap:0.5rem;margin-bottom:1rem;">
          <input type="checkbox" id="pedit-isActive" style="width:1rem;height:1rem;accent-color:var(--primary);">
          <label for="pedit-isActive" style="font-size:0.875rem;font-weight:500;">Active (visible in store)</label>
        </div>
        <div style="display:flex;gap:0.75rem;justify-content:flex-end;">
          <button type="button" onclick="closeProductEditModal()" class="btn btn-sm" style="background:var(--card);border:1px solid var(--border);">Cancel</button>
          <button type="submit" class="btn btn-primary btn-sm" id="pedit-save-btn">Save Changes</button>
        </div>
      </form>
    </div>
  `;
  document.body.appendChild(modal);
  modal.addEventListener('click', function (e) { if (e.target === modal) closeProductEditModal(); });
  document.getElementById('product-edit-form').addEventListener('submit', saveProductEdit);

  // URL fallback
  document.getElementById('pedit-imageUrl-text').addEventListener('input', function () {
    const val = this.value.trim();
    document.getElementById('pedit-imageUrl').value = val;
    if (val) peditShowPreview(val, 'URL');
    else peditHidePreview();
  });

  // Upload zone click
  const zone = document.getElementById('pedit-upload-zone');
  const fileInput = document.getElementById('pedit-file-input');
  zone.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', function () {
    if (this.files && this.files[0]) handleProductImageFile(this.files[0]);
  });

  // Drag & drop
  zone.addEventListener('dragover', function (e) {
    e.preventDefault();
    this.style.borderColor = 'var(--primary)';
    this.style.background = 'color-mix(in srgb, var(--primary) 8%, var(--bg))';
  });
  zone.addEventListener('dragleave', function () {
    this.style.borderColor = 'var(--border)';
    this.style.background = 'var(--bg)';
  });
  zone.addEventListener('drop', function (e) {
    e.preventDefault();
    this.style.borderColor = 'var(--border)';
    this.style.background = 'var(--bg)';
    if (e.dataTransfer.files[0]) handleProductImageFile(e.dataTransfer.files[0]);
  });

  // Remove button
  document.getElementById('pedit-remove-image').addEventListener('click', function () {
    document.getElementById('pedit-imageUrl').value = '';
    document.getElementById('pedit-imageUrl-text').value = '';
    document.getElementById('pedit-file-input').value = '';
    peditHidePreview();
  });
}

function peditShowPreview(src, label) {
  const preview = document.getElementById('pedit-image-preview');
  const img = document.getElementById('pedit-preview-img');
  const lbl = document.getElementById('pedit-preview-label');
  if (preview && img) { img.src = src; if (lbl) lbl.textContent = label; preview.style.display = 'block'; }
}

function peditHidePreview() {
  const preview = document.getElementById('pedit-image-preview');
  if (preview) preview.style.display = 'none';
}

function peditSetUploadStatus(message, color) {
  const el = document.getElementById('pedit-upload-status');
  if (!el) return;
  if (message) { el.textContent = message; el.style.color = color || 'var(--muted-fg)'; el.style.display = 'block'; }
  else el.style.display = 'none';
}

async function handleProductImageFile(file) {
  const allowed = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowed.includes(file.type)) { peditSetUploadStatus('? Invalid file type. Use JPG, PNG or WEBP.', '#dc2626'); return; }
  if (file.size > 5 * 1024 * 1024) { peditSetUploadStatus('? File too large. Maximum is 5 MB.', '#dc2626'); return; }

  const reader = new FileReader();
  reader.onload = e => peditShowPreview(e.target.result, file.name);
  reader.readAsDataURL(file);

  peditSetUploadStatus('? Uploading...', '#6b7280');
  const btn = document.getElementById('pedit-save-btn');
  if (btn) btn.disabled = true;

  try {
    const result = await API.uploadImage(file);
    document.getElementById('pedit-imageUrl').value = result.url;
    document.getElementById('pedit-imageUrl-text').value = result.url;
    peditShowPreview(result.url, file.name);
    peditSetUploadStatus('? Uploaded successfully', '#16a34a');
  } catch (e) {
    peditSetUploadStatus(`? Upload failed: ${e.message}`, '#dc2626');
    document.getElementById('pedit-imageUrl').value = '';
    peditHidePreview();
  } finally {
    if (btn) btn.disabled = false;
  }
}

async function openProductEditModal(productId) {
  buildProductEditModal();
  try {
    const p = await adminGetProduct(productId);
    document.getElementById('pedit-id').value = p.id;
    document.getElementById('pedit-name').value = p.name || '';
    document.getElementById('pedit-description').value = p.description || '';
    document.getElementById('pedit-price').value = p.price || '';
    document.getElementById('pedit-stock').value = p.stock ?? 0;
    document.getElementById('pedit-imageUrl').value = p.imageUrl || '';
    document.getElementById('pedit-imageUrl-text').value = p.imageUrl || '';
    document.getElementById('pedit-isActive').checked = p.isActive !== false;
    document.getElementById('pedit-careLight').value = p.careLight || '';
    document.getElementById('pedit-careDifficulty').value = p.careDifficulty || '';
    document.getElementById('pedit-careWater').value = p.careWater || '';
    document.getElementById('pedit-careTemperature').value = p.careTemperature || '';
    document.getElementById('pedit-size').value = p.size || '';
    document.getElementById('pedit-file-input').value = '';
    peditSetUploadStatus('', '');

    if (p.imageUrl) {
      peditShowPreview(resolveImageUrl(p.imageUrl), 'Current image');
    } else {
      peditHidePreview();
    }

    const catSelect = document.getElementById('pedit-category');
    catSelect.innerHTML = allCategories.map(c =>
      `<option value="${c.id}" ${c.id === p.categoryId ? 'selected' : ''}>${c.name}</option>`
    ).join('');

    document.getElementById('product-edit-modal').style.display = 'flex';
  } catch (e) {
    showAdminToast('Failed to load product: ' + e.message, 'error');
  }
}

function closeProductEditModal() {
  const m = document.getElementById('product-edit-modal');
  if (m) m.style.display = 'none';
}

async function saveProductEdit(e) {
  e.preventDefault();
  const btn = document.getElementById('pedit-save-btn');
  btn.disabled = true; btn.textContent = 'Saving...';
  try {
    const id = document.getElementById('pedit-id').value;
    await adminUpdateProduct(id, {
      name: document.getElementById('pedit-name').value.trim(),
      description: document.getElementById('pedit-description').value.trim(),
      price: parseFloat(document.getElementById('pedit-price').value),
      stock: parseInt(document.getElementById('pedit-stock').value) || 0,
      categoryId: parseInt(document.getElementById('pedit-category').value),
      imageUrl: document.getElementById('pedit-imageUrl').value.trim(),
      isActive: document.getElementById('pedit-isActive').checked,
      careLight: document.getElementById('pedit-careLight').value,
      careDifficulty: document.getElementById('pedit-careDifficulty').value,
      careWater: document.getElementById('pedit-careWater').value.trim(),
      careTemperature: document.getElementById('pedit-careTemperature').value.trim(),
      size: document.getElementById('pedit-size').value
    });
    closeProductEditModal();
    showSuccess('Product updated successfully');
    loadProducts();
  } catch (e) {
    showAdminToast('Failed to update: ' + e.message, 'error');
  } finally {
    btn.disabled = false; btn.textContent = 'Save Changes';
  }
}

async function deleteProduct(id, name) {
  const confirmed = await adminConfirm('Delete Product', `Delete "${name}"? This cannot be undone.`, 'Delete');
  if (!confirmed) return;
  try {
    await adminDeleteProduct(id);
    showSuccess('Product deleted');
    loadProducts();
  } catch (e) {
    showAdminToast('Failed to delete: ' + e.message, 'error');
  }
}

