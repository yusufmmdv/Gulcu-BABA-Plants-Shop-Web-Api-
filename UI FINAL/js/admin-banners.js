let banners = [];

async function loadBanners() {
  try {
    banners = await API.getBanners();
    renderBanners();
  } catch (err) {
    document.getElementById('banner-list').innerHTML =
      '<div class="empty-state">Failed to load banners. Make sure you are logged in as Admin.</div>';
  }
}

function renderBanners() {
  const list = document.getElementById('banner-list');
  if (!banners || banners.length === 0) {
    list.innerHTML = '<div class="empty-state">No banners yet. Click "Add Banner" to create one.</div>';
    return;
  }

  list.innerHTML = banners.map(b => `
    <div class="banner-card">
      ${b.imageUrl
        ? `<img class="banner-thumb" src="${b.imageUrl}" alt="${b.title}" onerror="this.style.display='none'">`
        : `<div class="banner-thumb-placeholder">No image</div>`}
      <div class="banner-info">
        <h3>${escHtml(b.title)}</h3>
        ${b.subtitle ? `<p>${escHtml(b.subtitle)}</p>` : ''}
        <p style="margin-top:6px;">
          <span class="${b.isActive ? 'badge-active' : 'badge-inactive'}">${b.isActive ? '? Active' : 'Inactive'}</span>
        </p>
      </div>
      <div class="banner-actions">
        ${b.isActive
          ? `<button class="btn btn-secondary btn-sm" onclick="deactivate(${b.id})">Deactivate</button>`
          : `<button class="btn btn-primary btn-sm" onclick="activate(${b.id})">Set Active</button>`}
        <button class="btn btn-secondary btn-sm" onclick="openEditModal(${b.id})">Edit</button>
        <button class="btn btn-danger btn-sm" onclick="removeBanner(${b.id})">Delete</button>
      </div>
    </div>
  `).join('');
}

function escHtml(str) {
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function openAddModal() {
  document.getElementById('modal-title').textContent = 'Add Banner';
  document.getElementById('banner-id').value = '';
  document.getElementById('banner-title').value = '';
  document.getElementById('banner-subtitle').value = '';
  document.getElementById('banner-image-url').value = '';
  document.getElementById('img-preview').style.display = 'none';
  document.getElementById('banner-modal').classList.add('open');
}

function openEditModal(id) {
  const b = banners.find(x => x.id === id);
  if (!b) return;
  document.getElementById('modal-title').textContent = 'Edit Banner';
  document.getElementById('banner-id').value = b.id;
  document.getElementById('banner-title').value = b.title;
  document.getElementById('banner-subtitle').value = b.subtitle || '';
  document.getElementById('banner-image-url').value = b.imageUrl || '';
  const prev = document.getElementById('img-preview');
  if (b.imageUrl) { prev.src = b.imageUrl; prev.style.display = 'block'; }
  else prev.style.display = 'none';
  document.getElementById('banner-modal').classList.add('open');
}

function closeModal() {
  document.getElementById('banner-modal').classList.remove('open');
}

function previewImage() {
  const url = document.getElementById('banner-image-url').value.trim();
  const prev = document.getElementById('img-preview');
  if (url) { prev.src = url; prev.style.display = 'block'; }
  else prev.style.display = 'none';
}

async function saveBanner() {
  const id = document.getElementById('banner-id').value;
  const title = document.getElementById('banner-title').value.trim();
  const subtitle = document.getElementById('banner-subtitle').value.trim();
  const imageUrl = document.getElementById('banner-image-url').value.trim();

  if (!title) {
    showAdminToast('Title is required.', 'warning');
    return;
  }

  const data = { title, subtitle: subtitle || null, imageUrl: imageUrl || null };

  try {
    if (id) {
      await API.updateBanner(parseInt(id), data);
    } else {
      await API.createBanner(data);
    }
    closeModal();
    await loadBanners();
    showAdminToast(id ? 'Banner updated' : 'Banner created', 'success');
  } catch (err) {
    showAdminToast('Error saving banner: ' + err.message, 'error');
  }
}

async function activate(id) {
  try {
    await API.activateBanner(id);
    await loadBanners();
  } catch (err) {
    showAdminToast('Error activating banner: ' + err.message, 'error');
  }
}

async function deactivate(id) {
  try {
    await API.deactivateBanner(id);
    await loadBanners();
  } catch (err) {
    showAdminToast('Error deactivating banner: ' + err.message, 'error');
  }
}

async function removeBanner(id) {
  const confirmed = await adminConfirm('Delete Banner', 'Delete this banner? This cannot be undone.', 'Delete');
  if (!confirmed) return;
  try {
    await API.deleteBanner(id);
    await loadBanners();
    showAdminToast('Banner deleted', 'success');
  } catch (err) {
    showAdminToast('Error deleting banner: ' + err.message, 'error');
  }
}

async function uploadBannerImage(input) {
  const file = input.files[0];
  if (!file) return;

  const status = document.getElementById('upload-status');
  status.textContent = 'Uploading...';
  status.style.display = 'block';
  status.style.color = '#6b7280';

  const formData = new FormData();
  formData.append('file', file);

  try {
    const token = localStorage.getItem('authToken');
    const BASE = (typeof API_CONFIG !== 'undefined' ? API_CONFIG.baseURL : 'http://localhost:5000/api');
    const res = await fetch(BASE + '/upload', {
      method: 'POST',
      headers: { 'Authorization': 'Bearer ' + token },
      body: formData
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Upload failed');
    }

    const data = await res.json();
    document.getElementById('banner-image-url').value = data.url;
    previewImage();
    status.textContent = '? Uploaded successfully';
    status.style.color = '#059669';
  } catch (err) {
    status.textContent = '? ' + err.message;
    status.style.color = '#dc2626';
  }

  input.value = '';
}

// Close modal on overlay click
document.getElementById('banner-modal').addEventListener('click', function(e) {
  if (e.target === this) closeModal();
});

loadBanners();
