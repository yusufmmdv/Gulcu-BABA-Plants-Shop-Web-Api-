// Blog Management Page Logic
let blogCurrentPage = 1;
let blogTotalPages = 1;
const blogPageSize = 10;
let editingBlogId = null;

function formatBlogDate(dateString) {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

document.addEventListener('DOMContentLoaded', function () {
  initAdminPage();

  // Add Post button
  const addBtn = document.querySelector('.btn-primary.btn-sm');
  if (addBtn) {
    addBtn.removeAttribute('onclick');
    addBtn.addEventListener('click', openAddBlogModal);
  }

  // Search
  const searchInput = document.querySelector('.search-box input');
  if (searchInput) {
    searchInput.addEventListener('input', debounce(function () {
      blogCurrentPage = 1;
      loadBlogPosts();
    }, 400));
  }

  loadBlogPosts();
});

async function loadBlogPosts() {
  const tbody = document.getElementById('blog-table-body');
  if (!tbody) return;
  tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:20px">Loading...</td></tr>';

  try {
    const result = await adminGetBlogPosts(blogCurrentPage, blogPageSize);
    const posts = result.data || [];
    blogTotalPages = result.totalPages || 1;

    updateBlogPagination(result.totalCount || posts.length);

    if (posts.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:20px;color:var(--muted-fg)">No blog posts found</td></tr>';
      return;
    }

    tbody.innerHTML = posts.map(post => `
      <tr>
        <td>
          <div class="product-thumb">
            <img src="${post.imageUrl || ''}" alt="${post.title || ''}" onerror="this.style.display='none'">
          </div>
        </td>
        <td class="td-bold">${post.title || ''}</td>
        <td class="hide-md td-muted">${post.tags || '—'}</td>
        <td class="hide-md td-muted">${post.author || 'Admin'}</td>
        <td class="hide-sm td-muted">${formatBlogDate(post.publishedAt || post.createdAt)}</td>
        <td>
          <span class="badge ${post.isPublished ? 'badge-active' : 'badge-inactive'}" 
                style="cursor:pointer;" 
                title="${post.isPublished ? 'Click to unpublish' : 'Click to publish'}"
                onclick="toggleBlogPublish(${post.id}, ${post.isPublished})">
            ${post.isPublished ? 'Published' : 'Draft'}
          </span>
        </td>
        <td style="text-align:right">
          <div class="actions-row">
            <button class="btn-icon" title="Edit" onclick="openEditBlogModal(${post.id})">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            </button>
            <button class="btn-icon btn-icon-danger" title="Delete" onclick="deleteBlogPost(${post.id}, '${(post.title || '').replace(/'/g, "\\'")}')">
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

function updateBlogPagination(total) {
  let bar = document.getElementById('blog-page-bar');
  if (!bar) {
    const paginationEl = document.querySelector('.pagination');
    if (paginationEl) {
      paginationEl.style.cssText = 'display:flex;align-items:center;justify-content:space-between;padding:1rem 0;font-size:0.875rem;color:var(--muted-fg);';
      paginationEl.innerHTML = `
        <span id="blog-page-info"></span>
        <div style="display:flex;gap:0.5rem;">
          <button id="blog-prev-btn" class="btn btn-sm" style="background:var(--card);border:1px solid var(--border);" onclick="changeBlogPage(-1)">Previous</button>
          <button id="blog-next-btn" class="btn btn-sm" style="background:var(--card);border:1px solid var(--border);" onclick="changeBlogPage(1)">Next</button>
        </div>
      `;
      bar = paginationEl;
      bar.id = 'blog-page-bar';
    }
  }
  const info = document.getElementById('blog-page-info');
  if (info) info.textContent = `Page ${blogCurrentPage} of ${blogTotalPages} (${total} total)`;
  const prev = document.getElementById('blog-prev-btn');
  const next = document.getElementById('blog-next-btn');
  if (prev) prev.disabled = blogCurrentPage <= 1;
  if (next) next.disabled = blogCurrentPage >= blogTotalPages;
}

function changeBlogPage(dir) {
  const next = blogCurrentPage + dir;
  if (next < 1 || next > blogTotalPages) return;
  blogCurrentPage = next;
  loadBlogPosts();
}

function buildBlogModal() {
  let modal = document.getElementById('blog-modal');
  if (modal) return modal;

  modal = document.createElement('div');
  modal.id = 'blog-modal';
  modal.style.cssText = 'display:none;position:fixed;inset:0;background:rgba(0,0,0,0.5);z-index:9999;align-items:center;justify-content:center;';
  modal.innerHTML = `
    <div style="background:var(--card);border-radius:var(--radius);padding:1.5rem;width:90%;max-width:620px;max-height:90vh;overflow-y:auto;">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:1.25rem;">
        <h2 id="blog-modal-title" style="font-size:1.125rem;font-weight:600;">Add Blog Post</h2>
        <button onclick="closeBlogModal()" class="btn-icon">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>
      <div id="blog-form-errors" style="display:none;background:#fef2f2;border:1px solid #fca5a5;border-radius:6px;padding:10px 14px;margin-bottom:1rem;color:#b91c1c;font-size:0.875rem;"></div>
      <form id="blog-form">
        <input type="hidden" id="bf-id">
        <div class="form-group">
          <label>Title *</label>
          <input class="form-input form-input-sm" type="text" id="bf-title" required>
        </div>
        <div class="form-group">
          <label>Excerpt <span style="color:#6b7280;font-weight:400;">(max 500 chars)</span></label>
          <input class="form-input form-input-sm" type="text" id="bf-excerpt" placeholder="Short summary...">
        </div>
        <div class="form-group">
          <label>Content * <span style="color:#6b7280;font-weight:400;">(minimum 50 characters)</span></label>
          <textarea class="form-textarea" id="bf-content" rows="6" required></textarea>
          <small id="bf-content-count" style="color:#6b7280;font-size:0.75rem;">0 characters</small>
        </div>
        <div class="form-grid form-grid-2">
          <div class="form-group">
            <label>Author</label>
            <input class="form-input form-input-sm" type="text" id="bf-author" placeholder="Admin">
          </div>
          <div class="form-group">
            <label>Tags</label>
            <input class="form-input form-input-sm" type="text" id="bf-tags" placeholder="plants, care, tips">
          </div>
        </div>

        <div class="form-group">
          <label>Image</label>
          <input type="hidden" id="bf-imageUrl">

          <div id="bf-upload-zone"
            style="border:2px dashed var(--border);border-radius:var(--radius);padding:1.25rem;text-align:center;cursor:pointer;transition:border-color 0.2s,background 0.2s;background:var(--bg);">
            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="color:var(--muted-fg);margin-bottom:0.5rem;"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
            <p style="margin:0 0 0.25rem;font-size:0.875rem;font-weight:500;color:var(--fg);">Click to upload or drag &amp; drop</p>
            <p style="margin:0;font-size:0.75rem;color:var(--muted-fg);">JPG, PNG, WEBP, GIF — max 5 MB</p>
            <input type="file" id="bf-file-input" accept=".jpg,.jpeg,.png,.webp,.gif" style="display:none;">
          </div>

          <div id="bf-image-preview" style="display:none;margin-top:0.75rem;position:relative;border:1px solid var(--border);border-radius:var(--radius);overflow:hidden;">
            <img id="bf-preview-img" src="" alt="Preview" style="width:100%;max-height:200px;object-fit:cover;display:block;">
            <div style="padding:0.5rem 0.75rem;display:flex;align-items:center;justify-content:space-between;background:var(--card);border-top:1px solid var(--border);">
              <span id="bf-preview-label" style="font-size:0.75rem;color:var(--muted-fg);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:75%;"></span>
              <button type="button" id="bf-remove-image" style="font-size:0.75rem;color:#dc2626;background:none;border:none;cursor:pointer;padding:0;">? Remove</button>
            </div>
          </div>

          <div id="bf-upload-status" style="display:none;margin-top:0.5rem;font-size:0.8125rem;"></div>

          <details style="margin-top:0.75rem;">
            <summary style="font-size:0.8125rem;color:var(--muted-fg);cursor:pointer;user-select:none;">Or paste an image URL instead</summary>
            <input class="form-input form-input-sm" type="text" id="bf-imageUrl-text" placeholder="https://... or /uploads/image.jpg" style="margin-top:0.5rem;">
          </details>
        </div>

        <div style="display:flex;align-items:center;gap:0.5rem;margin-bottom:1rem;">
          <input type="checkbox" id="bf-published" style="width:1rem;height:1rem;accent-color:var(--primary);">
          <label for="bf-published" style="font-size:0.875rem;font-weight:500;">Publish immediately</label>
        </div>
        <div style="display:flex;gap:0.75rem;justify-content:flex-end;">
          <button type="button" onclick="closeBlogModal()" class="btn btn-sm" style="background:var(--card);border:1px solid var(--border);">Cancel</button>
          <button type="submit" class="btn btn-primary btn-sm" id="bf-submit-btn">Save Post</button>
        </div>
      </form>
    </div>
  `;
  document.body.appendChild(modal);
  modal.addEventListener('click', function (e) { if (e.target === modal) closeBlogModal(); });
  document.getElementById('blog-form').addEventListener('submit', saveBlogPost);

  // Live character counter for content
  document.getElementById('bf-content').addEventListener('input', function () {
    const count = this.value.length;
    const counter = document.getElementById('bf-content-count');
    if (counter) {
      counter.textContent = `${count} characters${count < 50 ? ` (need ${50 - count} more)` : ' ?'}`;
      counter.style.color = count < 50 ? '#dc2626' : '#16a34a';
    }
  });

  // URL text fallback — sync to hidden field
  document.getElementById('bf-imageUrl-text').addEventListener('input', function () {
    const val = this.value.trim();
    document.getElementById('bf-imageUrl').value = val;
    if (val) {
      showImagePreview(val, 'URL');
    } else {
      hideImagePreview();
    }
  });

  // Upload zone — click
  const zone = document.getElementById('bf-upload-zone');
  const fileInput = document.getElementById('bf-file-input');

  zone.addEventListener('click', () => fileInput.click());

  fileInput.addEventListener('change', function () {
    if (this.files && this.files[0]) handleBlogImageFile(this.files[0]);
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
    const file = e.dataTransfer.files[0];
    if (file) handleBlogImageFile(file);
  });

  // Remove button
  document.getElementById('bf-remove-image').addEventListener('click', function () {
    document.getElementById('bf-imageUrl').value = '';
    document.getElementById('bf-imageUrl-text').value = '';
    document.getElementById('bf-file-input').value = '';
    hideImagePreview();
  });

  return modal;
}

function showImagePreview(src, label) {
  const preview = document.getElementById('bf-image-preview');
  const img = document.getElementById('bf-preview-img');
  const lbl = document.getElementById('bf-preview-label');
  if (preview && img) {
    img.src = src;
    if (lbl) lbl.textContent = label;
    preview.style.display = 'block';
  }
}

function hideImagePreview() {
  const preview = document.getElementById('bf-image-preview');
  if (preview) preview.style.display = 'none';
}

function setBlogUploadStatus(message, color) {
  const el = document.getElementById('bf-upload-status');
  if (!el) return;
  if (message) {
    el.textContent = message;
    el.style.color = color || 'var(--muted-fg)';
    el.style.display = 'block';
  } else {
    el.style.display = 'none';
  }
}

async function handleBlogImageFile(file) {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  if (!allowedTypes.includes(file.type)) {
    setBlogUploadStatus('? Invalid file type. Use JPG, PNG, WEBP or GIF.', '#dc2626');
    return;
  }
  if (file.size > 5 * 1024 * 1024) {
    setBlogUploadStatus('? File too large. Maximum is 5 MB.', '#dc2626');
    return;
  }

  // Show local preview immediately
  const reader = new FileReader();
  reader.onload = function (e) {
    showImagePreview(e.target.result, file.name);
  };
  reader.readAsDataURL(file);

  setBlogUploadStatus('? Uploading...', '#6b7280');
  const btn = document.getElementById('bf-submit-btn');
  if (btn) btn.disabled = true;

  try {
    const result = await API.uploadImage(file);
    document.getElementById('bf-imageUrl').value = result.url;
    document.getElementById('bf-imageUrl-text').value = result.url;
    showImagePreview(result.url, file.name);
    setBlogUploadStatus('? Uploaded successfully', '#16a34a');
  } catch (e) {
    setBlogUploadStatus(`? Upload failed: ${e.message}`, '#dc2626');
    document.getElementById('bf-imageUrl').value = '';
    hideImagePreview();
  } finally {
    if (btn) btn.disabled = false;
  }
}

function openAddBlogModal() {
  editingBlogId = null;
  const modal = buildBlogModal();
  document.getElementById('blog-modal-title').textContent = 'Add Blog Post';
  document.getElementById('bf-id').value = '';
  document.getElementById('bf-title').value = '';
  document.getElementById('bf-excerpt').value = '';
  document.getElementById('bf-content').value = '';
  document.getElementById('bf-author').value = '';
  document.getElementById('bf-tags').value = '';
  document.getElementById('bf-imageUrl').value = '';
  document.getElementById('bf-imageUrl-text').value = '';
  document.getElementById('bf-file-input').value = '';
  document.getElementById('bf-published').checked = true;
  document.getElementById('bf-submit-btn').textContent = 'Create Post';
  hideImagePreview();
  setBlogUploadStatus('', '');
  const errBox = document.getElementById('blog-form-errors');
  if (errBox) errBox.style.display = 'none';
  modal.style.display = 'flex';
}

async function openEditBlogModal(postId) {
  try {
    const post = await adminGetBlogPost(postId);
    editingBlogId = postId;
    const modal = buildBlogModal();
    document.getElementById('blog-modal-title').textContent = 'Edit Blog Post';
    document.getElementById('bf-id').value = post.id;
    document.getElementById('bf-title').value = post.title || '';
    document.getElementById('bf-excerpt').value = post.excerpt || '';
    document.getElementById('bf-content').value = post.content || '';
    document.getElementById('bf-author').value = post.author || '';
    document.getElementById('bf-tags').value = post.tags || '';
    document.getElementById('bf-imageUrl').value = post.imageUrl || '';
    document.getElementById('bf-imageUrl-text').value = post.imageUrl || '';
    document.getElementById('bf-file-input').value = '';
    document.getElementById('bf-published').checked = !!post.isPublished;
    document.getElementById('bf-submit-btn').textContent = 'Save Changes';
    setBlogUploadStatus('', '');
    if (post.imageUrl) {
      showImagePreview(post.imageUrl, 'Current image');
    } else {
      hideImagePreview();
    }
    modal.style.display = 'flex';
  } catch (e) {
    showAdminToast('Failed to load post: ' + e.message, 'error');
  }
}

function closeBlogModal() {
  const m = document.getElementById('blog-modal');
  if (m) m.style.display = 'none';
}

async function saveBlogPost(e) {
  e.preventDefault();
  const btn = document.getElementById('bf-submit-btn');
  const errBox = document.getElementById('blog-form-errors');

  // Client-side validation
  const content = document.getElementById('bf-content').value.trim();
  if (content.length < 50) {
    showBlogFormError(`Content is too short (${content.length} chars). Minimum is 50 characters.`);
    return;
  }

  btn.disabled = true;
  btn.textContent = 'Saving...';
  if (errBox) errBox.style.display = 'none';

  const data = {
    title: document.getElementById('bf-title').value.trim(),
    excerpt: document.getElementById('bf-excerpt').value.trim(),
    content: content,
    author: document.getElementById('bf-author').value.trim() || 'Admin',
    tags: document.getElementById('bf-tags').value.trim(),
    imageUrl: document.getElementById('bf-imageUrl').value.trim(),
    isPublished: document.getElementById('bf-published').checked
  };

  try {
    if (editingBlogId) {
      await adminUpdateBlogPost(editingBlogId, data);
      showSuccess('Blog post updated successfully');
    } else {
      await adminCreateBlogPost(data);
      showSuccess('Blog post created successfully');
    }
    closeBlogModal();
    loadBlogPosts();
  } catch (e) {
    showBlogFormError(e.message);
  } finally {
    btn.disabled = false;
    btn.textContent = editingBlogId ? 'Save Changes' : 'Create Post';
  }
}

function showBlogFormError(message) {
  const errBox = document.getElementById('blog-form-errors');
  if (errBox) {
    errBox.textContent = message;
    errBox.style.display = 'block';
    errBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

async function deleteBlogPost(postId, title) {
  const confirmed = await adminConfirm('Delete Post', `Delete "${title}"? This cannot be undone.`, 'Delete');
  if (!confirmed) return;
  try {
    await adminDeleteBlogPost(postId);
    showSuccess('Blog post deleted');
    loadBlogPosts();
  } catch (e) {
    showAdminToast('Failed to delete: ' + e.message, 'error');
  }
}

async function toggleBlogPublish(postId, currentlyPublished) {
  try {
    const post = await adminGetBlogPost(postId);
    const updated = {
      title: post.title,
      content: post.content,
      excerpt: post.excerpt || '',
      author: post.author || 'Admin',
      tags: post.tags || '',
      imageUrl: post.imageUrl || '',
      isPublished: !currentlyPublished
    };
    await adminUpdateBlogPost(postId, updated);
    showSuccess(currentlyPublished ? 'Post unpublished' : 'Post published successfully!');
    loadBlogPosts();
  } catch (e) {
    showAdminToast('Failed to update status: ' + e.message, 'error');
  }
}
