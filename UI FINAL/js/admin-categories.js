// Categories Management Page Logic
let editingCategoryId = null;

function formatCategoryDate(dateString) {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

document.addEventListener('DOMContentLoaded', function () {
  initAdminPage();

  document.getElementById('add-category-btn').addEventListener('click', openAddCategoryModal);
  loadCategories();
});

async function loadCategories() {
  const tbody = document.getElementById('categories-table-body');
  if (!tbody) return;
  tbody.innerHTML = '<tr><td colspan="3" style="text-align:center;padding:20px">Loading...</td></tr>';

  try {
    const cats = await adminGetCategories();
    const categories = Array.isArray(cats) ? cats : [];

    if (categories.length === 0) {
      tbody.innerHTML = '<tr><td colspan="3" style="text-align:center;padding:20px;color:var(--muted-fg)">No categories found</td></tr>';
      return;
    }

    tbody.innerHTML = categories.map(c => `
      <tr>
        <td class="td-bold">#${c.id}</td>
        <td class="td-bold">${c.name || ''}</td>
        <td style="text-align:right">
          <div class="actions-row">
            <button class="btn-icon" title="Edit" onclick="openEditCategoryModal(${c.id}, '${(c.name || '').replace(/'/g, "\\'")}')">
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
    tbody.innerHTML = `<tr><td colspan="3" style="text-align:center;padding:20px;color:var(--destructive)">Error: ${e.message}</td></tr>`;
  }
}

function buildCategoryModal() {
  let modal = document.getElementById('cat-modal');
  if (modal) return modal;

  modal = document.createElement('div');
  modal.id = 'cat-modal';
  modal.style.cssText = 'display:none;position:fixed;inset:0;background:rgba(0,0,0,0.5);z-index:9999;align-items:center;justify-content:center;';
  modal.innerHTML = `
    <div style="background:var(--card);border-radius:var(--radius);padding:1.5rem;width:90%;max-width:420px;">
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
        <div style="display:flex;gap:0.75rem;justify-content:flex-end;margin-top:1rem;">
          <button type="button" onclick="closeCategoryModal()" class="btn btn-sm" style="background:var(--card);border:1px solid var(--border);">Cancel</button>
          <button type="submit" class="btn btn-primary btn-sm" id="cat-submit-btn">Save</button>
        </div>
      </form>
    </div>
  `;
  document.body.appendChild(modal);
  modal.addEventListener('click', function (e) { if (e.target === modal) closeCategoryModal(); });
  document.getElementById('cat-form').addEventListener('submit', saveCategory);
  return modal;
}

function openAddCategoryModal() {
  editingCategoryId = null;
  const modal = buildCategoryModal();
  document.getElementById('cat-modal-title').textContent = 'Add Category';
  document.getElementById('cat-id').value = '';
  document.getElementById('cat-name').value = '';
  document.getElementById('cat-submit-btn').textContent = 'Create';
  modal.style.display = 'flex';
}

function openEditCategoryModal(id, name) {
  editingCategoryId = id;
  const modal = buildCategoryModal();
  document.getElementById('cat-modal-title').textContent = 'Edit Category';
  document.getElementById('cat-id').value = id;
  document.getElementById('cat-name').value = name;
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
  btn.disabled = true; btn.textContent = 'Saving...';

  const name = document.getElementById('cat-name').value.trim();
  try {
    if (editingCategoryId) {
      await adminUpdateCategory(editingCategoryId, { id: editingCategoryId, name });
      showSuccess('Category updated');
    } else {
      await adminCreateCategory({ name });
      showSuccess('Category created');
    }
    closeCategoryModal();
    loadCategories();
  } catch (e) {
    alert('Error: ' + e.message);
  } finally {
    btn.disabled = false;
    btn.textContent = editingCategoryId ? 'Save Changes' : 'Create';
  }
}

async function deleteCategory(id, name) {
  if (!confirmDelete(name)) return;
  try {
    await adminDeleteCategory(id);
    showSuccess('Category deleted');
    loadCategories();
  } catch (e) {
    alert('Failed to delete: ' + e.message);
  }
}
