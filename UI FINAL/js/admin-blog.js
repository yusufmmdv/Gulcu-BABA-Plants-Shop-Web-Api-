// Blog Management Page Logic
let currentPage = 1;
let totalPages = 1;
const itemsPerPage = 10;
let editingPostId = null;

document.addEventListener('DOMContentLoaded', function() {
  initAdminPage();
  loadBlogPosts();
  setupEventListeners();
});

function setupEventListeners() {
  const searchInput = document.querySelector('.search-box input');
  if (searchInput) searchInput.addEventListener('input', debounce(handleSearch, 500));

  const prevBtn = document.querySelector('.pagination button:first-child');
  const nextBtn = document.querySelector('.pagination button:last-child');
  if (prevBtn) prevBtn.addEventListener('click', () => changePage(-1));
  if (nextBtn) nextBtn.addEventListener('click', () => changePage(1));

  // Add Post button
  const addBtn = document.querySelector('.btn-primary');
  if (addBtn) addBtn.addEventListener('click', openAddModal);
}

async function loadBlogPosts(filters = {}) {
  try {
    showLoading('blog-table-body');
    const response = await adminGetBlogPosts(currentPage, itemsPerPage);
    let posts = response.data || response;
    totalPages = response.totalPages || 1;

    if (filters.search) {
      const q = filters.search.toLowerCase();
      posts = posts.filter(p => p.title.toLowerCase().includes(q));
    }

    renderBlogPosts(posts);
    updatePaginationButtons();
  } catch (error) {
    showError('Failed to load blog posts: ' + error.message, 'blog-table-body');
  }
}

function renderBlogPosts(posts) {
  const tbody = document.querySelector('tbody');
  if (!tbody) return;

  if (!posts || posts.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:20px">No blog posts found</td></tr>';
    return;
  }

  tbody.innerHTML = posts.map(post => `
    <tr data-post-id="${post.id}">
      <td>
        <div class="product-thumb">
          <img src="${post.imageUrl || 'https://images.unsplash.com/photo-1466781783364-36c955e42a7f?w=80&h=80&fit=crop'}" alt="${post.title || ''}">
        </div>
      </td>
      <td class="td-bold">${post.title || ''}</td>
      <td class="hide-md">${post.category || post.categoryName || '-'}</td>
      <td class="hide-md">${post.author || 'Admin'}</td>
      <td class="hide-sm">${formatDate(post.publishedAt || post.createdAt)}</td>
      <td><span class="badge badge-success">Published</span></td>
      <td class="td-actions">
        <button class="btn-icon" onclick="openEditModal(${post.id})" aria-label="Edit">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
        </button>
        <button class="btn-icon" onclick="deletePost(${post.id}, '${(post.title || '').replace(/'/g, "\\'")}')" aria-label="Delete">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
        </button>
      </td>
    </tr>
  `).join('');
}

function openAddModal() {
  editingPostId = null;
  openBlogModal({ title: '', content: '', category: '', imageUrl: '', author: '' });
}

async function openEditModal(postId) {
  try {
    const post = await adminGetBlogPost(postId);
    editingPostId = postId;
    openBlogModal(post);
  } catch (error) {
    showError('Failed to load post: ' + error.message);
  }
}

function openBlogModal(post = {}) {
  let modal = document.getElementById('blog-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'blog-modal';
    modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;z-index:9999;';
    document.body.appendChild(modal);
  }

  modal.innerHTML = `
    <div style="background:white;border-radius:12px;padding:32px;width:100%;max-width:520px;max-height:90vh;overflow-y:auto;">
      <h2 style="margin:0 0 24px;font-size:1.25rem;">${editingPostId ? 'Edit Blog Post' : 'New Blog Post'}</h2>
      <form id="blog-form">
        <div style="margin-bottom:16px;">
          <label style="display:block;font-size:0.875rem;font-weight:500;margin-bottom:6px;">Title *</label>
          <input id="bf-title" type="text" value="${post.title || ''}" required
            style="width:100%;padding:8px 12px;border:1px solid #e2e8f0;border-radius:6px;font-size:0.875rem;box-sizing:border-box;">
        </div>
        <div style="margin-bottom:16px;">
          <label style="display:block;font-size:0.875rem;font-weight:500;margin-bottom:6px;">Content *</label>
          <textarea id="bf-content" required rows="5"
            style="width:100%;padding:8px 12px;border:1px solid #e2e8f0;border-radius:6px;font-size:0.875rem;resize:vertical;box-sizing:border-box;">${post.content || ''}</textarea>
        </div>
        <div style="margin-bottom:16px;">
          <label style="display:block;font-size:0.875rem;font-weight:500;margin-bottom:6px;">Category</label>
          <input id="bf-category" type="text" value="${post.category || post.categoryName || ''}"
            style="width:100%;padding:8px 12px;border:1px solid #e2e8f0;border-radius:6px;font-size:0.875rem;box-sizing:border-box;">
        </div>
        <div style="margin-bottom:16px;">
          <label style="display:block;font-size:0.875rem;font-weight:500;margin-bottom:6px;">Author</label>
          <input id="bf-author" type="text" value="${post.author || 'Admin'}"
            style="width:100%;padding:8px 12px;border:1px solid #e2e8f0;border-radius:6px;font-size:0.875rem;box-sizing:border-box;">
        </div>
        <div style="margin-bottom:24px;">
          <label style="display:block;font-size:0.875rem;font-weight:500;margin-bottom:6px;">Image URL</label>
          <input id="bf-image" type="text" value="${post.imageUrl || ''}"
            style="width:100%;padding:8px 12px;border:1px solid #e2e8f0;border-radius:6px;font-size:0.875rem;box-sizing:border-box;">
        </div>
        <div style="display:flex;gap:12px;justify-content:flex-end;">
          <button type="button" onclick="closeBlogModal()"
            style="padding:8px 20px;border:1px solid #e2e8f0;border-radius:6px;background:white;cursor:pointer;font-size:0.875rem;">Cancel</button>
          <button type="submit"
            style="padding:8px 20px;border:none;border-radius:6px;background:#38a169;color:white;cursor:pointer;font-size:0.875rem;font-weight:500;">
            ${editingPostId ? 'Save Changes' : 'Create Post'}
          </button>
        </div>
      </form>
    </div>
  `;

  modal.style.display = 'flex';
  document.getElementById('blog-form').addEventListener('submit', saveBlogPost);
}

function closeBlogModal() {
  const modal = document.getElementById('blog-modal');
  if (modal) modal.style.display = 'none';
}

async function saveBlogPost(e) {
  e.preventDefault();

  const blogData = {
    title: document.getElementById('bf-title').value.trim(),
    content: document.getElementById('bf-content').value.trim(),
    category: document.getElementById('bf-category').value.trim(),
    author: document.getElementById('bf-author').value.trim(),
    imageUrl: document.getElementById('bf-image').value.trim()
  };

  try {
    if (editingPostId) {
      await adminUpdateBlogPost(editingPostId, blogData);
      showSuccess('Blog post updated successfully');
    } else {
      await adminCreateBlogPost(blogData);
      showSuccess('Blog post created successfully');
    }
    closeBlogModal();
    loadBlogPosts();
  } catch (error) {
    alert('Error: ' + error.message);
  }
}

async function deletePost(postId, postTitle) {
  if (!confirmDelete(postTitle)) return;
  try {
    await adminDeleteBlogPost(postId);
    showSuccess('Blog post deleted successfully');
    loadBlogPosts();
  } catch (error) {
    showError('Failed to delete: ' + error.message);
  }
}

function handleSearch(event) {
  loadBlogPosts({ search: event.target.value });
}

function changePage(direction) {
  const newPage = currentPage + direction;
  if (newPage < 1 || newPage > totalPages) return;
  currentPage = newPage;
  loadBlogPosts();
}

function updatePaginationButtons() {
  const prevBtn = document.querySelector('.pagination button:first-child');
  const nextBtn = document.querySelector('.pagination button:last-child');
  const pageNums = document.querySelectorAll('.pagination-num');

  if (prevBtn) prevBtn.disabled = currentPage === 1;
  if (nextBtn) nextBtn.disabled = currentPage === totalPages;

  pageNums.forEach((btn, i) => {
    btn.textContent = i + 1;
    btn.classList.toggle('active', i + 1 === currentPage);
  });
}

function formatDate(dateString) {
  if (!dateString) return '-';
  return new Date(dateString).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}
