// Categories Management Page Logic
let editingCategoryId = null;

document.addEventListener('DOMContentLoaded', function () {
  initAdminPage();
  document.getElementById('add-category-btn').addEventListener('click', openAddCategoryModal);
  loadCategories();
});

async function loadCategories() {
  const tbody = document.getElementById('categories-table-body');
  if (!tbody) return;
  tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;padding:20px">Loading...</td></tr>';

  try {
    const cats = await adminGetCategories();
    const categories = Array.isArray(cats) ? cats : [];

    if (categories.length === 0) {
      tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;padding:20px;color:var(--muted-fg)">No categories found</td></tr>';
      return;
    }

    tbody.innerHTML = categories.map(c => `
      <tr>
        <td class="td-bold">#${c.id}</td>
        <td>
          ${c.imageUrl
            ? `<img src="${c.imageUrl}" alt="${c.name}" style="width:56px;height:42px;object-fit:cover;border-radius:6px;">`
            : `<div style="width:56px;height:42px;background:var(--muted);border-radius:6px;display:flex;align-items:center;justify-content:center;font-size:0.7rem;color:var(--muted-fg);">No img</div>`
          }
        </td>
        <td class="td-bold">${c.name || ''}</td>
        <td style="text-align:right">
          <div class="actions-row">
            <button class="btn-icon" title="Edit" onclick="openEditCategoryModal(${c.id}, '${(c.name || '').replace(/'/g, "\\'")}', '${(c.imageUrl || '').replace(/'/g, "\\'")}')">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            </button>
            <button class="btn-icon btn-icon-danger" title="Delete" onclick="deleteCategory(${c.id}, '${(c.name || '').replace(/'/g, "\\'")}')">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
            </button>
          </div>
        </td>
      </tr>
    `).join('');
  } catch (e) {
    tbody.innerHTML = `<tr><td colspan="4" style="text-align:center;padding:20px;color:var(--destructive)">Error: ${e.message}</td></tr>`;
  }
}

function buildCategoryModal() {
  let modal = document.getElementById('cat-modal');
  if (modal) return modal;

  modal = document.createElement('div');
  modal.id = 'cat-modal';
  modal.style.cssText = 'display:none;position:fixed;inset:0;background:rgba(0,0,0,0.5);z-index:9999;align-items:center;justify-content:center;';
  modal.innerHTML = `
    <div style="background:var(--card);border-radius:var(--radius);padding:1.5rem;width:90%;max-width:460px;">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:1.25rem;">
        <h2 id="cat-modal-title" style="font-size:1.125rem;font-weight:600;">Add Category</h2>
        <button onclick="closeCategoryModal()" class="btn-icon">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>
      <form id="cat-form">
        <input type="hidden" id="cat-id">
        <div class="form-group">
          <label>Category Name *</label>
          <input class="form-input form-input-sm" type="text" id="cat-name" required placeholder="e.g. Indoor Plants">
        </div>
        <div class="form-group" style="margin-top:1rem;">
          <label>Category Image</label>
          <div id="cat-image-preview-wrap" style="margin-bottom:8px;display:none;">
            <img id="cat-image-preview" src="" alt="preview" style="width:100%;max-height:160px;object-fit:cover;border-radius:8px;border:1px solid var(--border);">
          </div>
          <input type="file" id="cat-image-file" accept="image/png,image/jpeg,image/webp" style="display:block;width:100%;font-size:0.85rem;">
          <p style="font-size:0.75rem;color:var(--muted-fg);margin-top:4px;">Upload a new image to replace the current one (JPG, PNG, WEBP, max 5MB)</p>
        </div>
        <div style="display:flex;gap:0.75rem;justify-content:flex-end;margin-top:1.25rem;">
          <button type="button" onclick="closeCategoryModal()" class="btn btn-sm" style="background:var(--card);border:1px solid var(--border);">Cancel</button>
          <button type="submit" class="btn btn-primary btn-sm" id="cat-submit-btn">Save</button>
        </div>
      </form>
    </div>
  `;
  document.body.appendChild(modal);
  modal.addEventListener('click', function (e) { if (e.target === modal) closeCategoryModal(); });

  // Image file preview
  document.getElementById('cat-image-file').addEventListener('change', function () {
    const file = this.files[0];
    const wrap = document.getElementById('cat-image-preview-wrap');
    const preview = document.getElementById('cat-image-preview');
    if (file) {
      const reader = new FileReader();
      reader.onload = e => { preview.src = e.target.result; wrap.style.display = 'block'; };
      reader.readAsDataURL(file);
    } else {
      wrap.style.display = 'none';
    }
  });

  document.getElementById('cat-form').addEventListener('submit', saveCategory);
  return modal;
}

function openAddCategoryModal() {
  editingCategoryId = null;
  const modal = buildCategoryModal();
  document.getElementById('cat-modal-title').textContent = 'Add Category';
  document.getElementById('cat-id').value = '';
  document.getElementById('cat-name').value = '';
  document.getElementById('cat-image-file').value = '';
  document.getElementById('cat-image-preview-wrap').style.display = 'none';
  document.getElementById('cat-submit-btn').textContent = 'Create';
  modal.style.display = 'flex';
}

function openEditCategoryModal(id, name, imageUrl) {
  editingCategoryId = id;
  const modal = buildCategoryModal();
  document.getElementById('cat-modal-title').textContent = 'Edit Category';
  document.getElementById('cat-id').value = id;
  document.getElementById('cat-name').value = name;
  document.getElementById('cat-image-file').value = '';

  const wrap = document.getElementById('cat-image-preview-wrap');
  const preview = document.getElementById('cat-image-preview');
  if (imageUrl) {
    preview.src = imageUrl;
    wrap.style.display = 'block';
  } else {
    wrap.style.display = 'none';
  }

  document.getElementById('cat-submit-btn').textContent = 'Save Changes';
  modal.style.display = 'flex';
}

function closeCategoryModal() {
  const m = document.getElementById('cat-modal');
  if (m) m.style.display = 'none';
}

async function saveCategory(e) {
  e.preventDefault();
  const btn = document.getElementById('cat-submit-btn');
  btn.disabled = true;
  btn.textContent = 'Saving...';

  const name = document.getElementById('cat-name').value.trim();
  const fileInput = document.getElementById('cat-image-file');
  const file = fileInput && fileInput.files[0];

  try {
    let savedId = editingCategoryId;
    if (editingCategoryId) {
      await adminUpdateCategory(editingCategoryId, { id: editingCategoryId, name });
    } else {
      const created = await adminCreateCategory({ name });
      savedId = created.id;
    }

    if (file && savedId) {
      await adminUploadCategoryImage(savedId, file);
    }

    showSuccess(editingCategoryId ? 'Category updated' : 'Category created');
    closeCategoryModal();
    loadCategories();
  } catch (err) {
    showAdminToast('Error: ' + err.message, 'error');
  } finally {
    btn.disabled = false;
    btn.textContent = editingCategoryId ? 'Save Changes' : 'Create';
  }
}

async function adminUploadCategoryImage(categoryId, file) {
  const formData = new FormData();
  formData.append('file', file);

  const token = API.getToken();
  const headers = {};
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const response = await fetch(`http://localhost:5000/api/categories/${categoryId}/image`, {
    method: 'POST',
    headers,
    body: formData
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || `Image upload failed (${response.status})`);
  }
  return await response.json();
}

async function deleteCategory(id, name) {
  const confirmed = await adminConfirm('Delete Category', `Delete "${name}"? This cannot be undone.`, 'Delete');
  if (!confirmed) return;
  try {
    await adminDeleteCategory(id);
    showSuccess('Category deleted');
    loadCategories();
  } catch (e) {
    showAdminToast('Failed to delete: ' + e.message, 'error');
  }
}
