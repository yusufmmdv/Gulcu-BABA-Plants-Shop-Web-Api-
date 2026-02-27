// Users Management Page Logic
let currentPage = 1;
let totalPages = 1;
const itemsPerPage = 10;

document.addEventListener('DOMContentLoaded', function() {
  initAdminPage();
  loadUsers();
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

// Load users from API
async function loadUsers() {
  try {
    showLoading('users-table-body');
    
    const response = await adminGetUsers(currentPage, itemsPerPage);
    const users = response.data || response;
    totalPages = response.totalPages || 1;
    
    renderUsers(users);
    updatePaginationButtons();
  } catch (error) {
    showError('Failed to load users: ' + error.message, 'users-table-body');
  }
}

// Render users table
function renderUsers(users) {
  const tbody = document.querySelector('tbody');
  if (!tbody) return;
  
  if (!users || users.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center">No users found</td></tr>';
    return;
  }
  
  tbody.innerHTML = users.map(user => `
    <tr data-user-id="${user.id}">
      <td>${user.id}</td>
      <td class="td-bold">${user.name || user.email}</td>
      <td>${user.email}</td>
      <td class="hide-md">${formatDate(user.createdAt || new Date())}</td>
      <td>
        <select class="role-select" onchange="updateUserRole(${user.id}, this.value)">
          <option value="customer" ${user.role === 'customer' ? 'selected' : ''}>Customer</option>
          <option value="admin" ${user.role === 'admin' ? 'selected' : ''}>Admin</option>
          <option value="moderator" ${user.role === 'moderator' ? 'selected' : ''}>Moderator</option>
        </select>
      </td>
      <td class="td-actions">
        <button class="btn-icon" onclick="editUser(${user.id})" aria-label="Edit">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
        </button>
        <button class="btn-icon ${user.banned ? 'text-success' : 'text-warning'}" 
                onclick="toggleUserBan(${user.id}, ${!user.banned})" 
                aria-label="${user.banned ? 'Unban' : 'Ban'}">
          ${user.banned ? 
            '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"/><path d="m9 12 2 2 4-4"/></svg>' :
            '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg>'
          }
        </button>
        <button class="btn-icon" onclick="deleteUser(${user.id}, '${user.email}')" aria-label="Delete">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
        </button>
      </td>
    </tr>
  `).join('');
}

// Update user role
async function updateUserRole(userId, newRole) {
  try {
    await adminChangeUserRole(userId, newRole);
    showSuccess('User role updated successfully');
  } catch (error) {
    showError('Failed to update user role: ' + error.message);
    loadUsers();
  }
}

// Toggle user ban status
async function toggleUserBan(userId, banned) {
  const action = banned ? 'ban' : 'unban';
  if (!confirm(`Are you sure you want to ${action} this user?`)) return;
  
  try {
    await adminToggleUserBan(userId, banned);
    showSuccess(`User ${action}ned successfully`);
    loadUsers();
  } catch (error) {
    showError(`Failed to ${action} user: ` + error.message);
  }
}

// Edit user
function editUser(userId) {
  alert('Edit user functionality - User ID: ' + userId);
  // Implement edit modal or redirect
}

// Delete user
async function deleteUser(userId, userEmail) {
  if (!confirmDelete(userEmail)) return;
  
  try {
    await adminDeleteUser(userId);
    showSuccess('User deleted successfully');
    loadUsers();
  } catch (error) {
    showError('Failed to delete user: ' + error.message);
  }
}

// Handle search
function handleSearch(event) {
  const query = event.target.value;
  loadUsers({ search: query });
}

// Change page
function changePage(direction) {
  const newPage = currentPage + direction;
  if (newPage < 1 || newPage > totalPages) return;
  
  currentPage = newPage;
  loadUsers();
}

// Update pagination buttons
function updatePaginationButtons() {
  const prevBtn = document.querySelector('.pagination button:first-child');
  const nextBtn = document.querySelector('.pagination button:last-child');
  const pageNums = document.querySelectorAll('.pagination-num');
  
  if (prevBtn) prevBtn.disabled = currentPage === 1;
  if (nextBtn) nextBtn.disabled = currentPage === totalPages;
  
  pageNums.forEach((btn, index) => {
    btn.textContent = index + 1;
    btn.classList.toggle('active', index + 1 === currentPage);
  });
}
