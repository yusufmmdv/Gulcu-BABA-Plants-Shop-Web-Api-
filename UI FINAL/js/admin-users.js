// Users Management Page Logic
let usersCurrentPage = 1;
let usersTotalPages = 1;
const usersPageSize = 15;

function formatUserDate(dateString) {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

document.addEventListener('DOMContentLoaded', function () {
  initAdminPage();

  const searchInput = document.querySelector('.search-box input');
  if (searchInput) {
    searchInput.addEventListener('input', debounce(function () {
      usersCurrentPage = 1;
      loadUsers();
    }, 400));
  }

  const roleFilter = document.getElementById('role-filter');
  if (roleFilter) {
    roleFilter.addEventListener('change', function () {
      usersCurrentPage = 1;
      loadUsers();
    });
  }

  loadUsers();
});

async function loadUsers() {
  const tbody = document.getElementById('users-table-body');
  if (!tbody) return;
  tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:20px">Loading...</td></tr>';

  const searchInput = document.querySelector('.search-box input');
  const roleFilter = document.getElementById('role-filter');

  const filters = {};
  if (searchInput && searchInput.value.trim()) filters.search = searchInput.value.trim();
  if (roleFilter && roleFilter.value) filters.role = roleFilter.value;

  try {
    const result = await adminGetUsers(usersCurrentPage, usersPageSize, filters);
    const users = result.data || [];
    usersTotalPages = result.totalPages || 1;

    updateUsersPagination(result.totalCount || users.length);

    if (users.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:20px;color:var(--muted-fg)">No users found</td></tr>';
      return;
    }

    tbody.innerHTML = users.map(user => {
      const fullName = [user.firstName, user.lastName].filter(Boolean).join(' ') || '—';
      const isAdmin = user.role === 'Admin';
      const initials = ((user.firstName || user.email || '?')[0]).toUpperCase();
      const userJson = JSON.stringify(user).replace(/"/g, '&quot;');

      return `
        <tr>
          <td>
            <div style="display:flex;align-items:center;gap:0.75rem;">
              <div style="width:36px;height:36px;border-radius:50%;background:${isAdmin ? 'var(--primary)' : '#6b7280'};color:#fff;display:flex;align-items:center;justify-content:center;font-weight:600;font-size:0.875rem;flex-shrink:0;">${initials}</div>
              <div>
                <div style="font-weight:500;font-size:0.875rem;">${fullName}</div>
                <div style="font-size:0.75rem;color:var(--muted-fg);">${user.email || ''}</div>
              </div>
            </div>
          </td>
          <td class="hide-md td-muted">${user.phoneNumber || '—'}</td>
          <td class="hide-md td-muted" style="max-width:160px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="${user.address || ''}">${user.address || '—'}</td>
          <td class="hide-sm td-muted">${formatUserDate(user.createdAt)}</td>
          <td>
            <span class="badge ${isAdmin ? 'badge-active' : 'badge-inactive'}">${isAdmin ? 'Admin' : 'User'}</span>
          </td>
          <td>
            <span class="badge ${user.emailConfirmed ? 'badge-active' : 'badge-inactive'}">${user.emailConfirmed ? 'Confirmed' : 'Unconfirmed'}</span>
          </td>
          <td style="text-align:right">
            <button class="btn-icon" title="View details" onclick="openUserDetailModal(JSON.parse(this.dataset.user))" data-user="${userJson}">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
            </button>
          </td>
        </tr>
      `;
    }).join('');
  } catch (e) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;padding:20px;color:var(--destructive)">Error: ${e.message}</td></tr>`;
  }
}

function updateUsersPagination(total) {
  let bar = document.getElementById('users-page-bar');
  if (!bar) {
    const paginationEl = document.querySelector('.pagination');
    if (paginationEl) {
      paginationEl.style.cssText = 'display:flex;align-items:center;justify-content:space-between;padding:1rem 0;font-size:0.875rem;color:var(--muted-fg);';
      paginationEl.innerHTML = `
        <span id="users-page-info"></span>
        <div style="display:flex;gap:0.5rem;">
          <button id="users-prev-btn" class="btn btn-sm" style="background:var(--card);border:1px solid var(--border);" onclick="changeUsersPage(-1)">Previous</button>
          <button id="users-next-btn" class="btn btn-sm" style="background:var(--card);border:1px solid var(--border);" onclick="changeUsersPage(1)">Next</button>
        </div>
      `;
      bar = paginationEl;
      bar.id = 'users-page-bar';
    }
  }
  const info = document.getElementById('users-page-info');
  if (info) info.textContent = `Page ${usersCurrentPage} of ${usersTotalPages} (${total} total)`;
  const prev = document.getElementById('users-prev-btn');
  const next = document.getElementById('users-next-btn');
  if (prev) prev.disabled = usersCurrentPage <= 1;
  if (next) next.disabled = usersCurrentPage >= usersTotalPages;
}

function changeUsersPage(dir) {
  const next = usersCurrentPage + dir;
  if (next < 1 || next > usersTotalPages) return;
  usersCurrentPage = next;
  loadUsers();
}

function openUserDetailModal(user) {
  let modal = document.getElementById('user-detail-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'user-detail-modal';
    modal.style.cssText = 'display:none;position:fixed;inset:0;background:rgba(0,0,0,0.5);z-index:9999;align-items:center;justify-content:center;';
    document.body.appendChild(modal);
    modal.addEventListener('click', function (e) { if (e.target === modal) modal.style.display = 'none'; });
  }

  const fullName = [user.firstName, user.lastName].filter(Boolean).join(' ') || 'No name';
  const isAdmin = user.role === 'Admin';
  const initials = ((user.firstName || user.email || '?')[0]).toUpperCase();

  modal.innerHTML = `
    <div style="background:var(--card);border-radius:var(--radius);padding:1.5rem;width:90%;max-width:460px;max-height:90vh;overflow-y:auto;">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:1.25rem;">
        <h2 style="font-size:1.125rem;font-weight:600;">User Details</h2>
        <button onclick="document.getElementById('user-detail-modal').style.display='none'" class="btn-icon">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>

      <div style="display:flex;align-items:center;gap:1rem;padding:1rem;background:var(--bg);border-radius:var(--radius);margin-bottom:1.25rem;">
        <div style="width:56px;height:56px;border-radius:50%;background:${isAdmin ? 'var(--primary)' : '#6b7280'};color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:1.25rem;flex-shrink:0;">${initials}</div>
        <div>
          <div style="font-weight:600;font-size:1rem;">${fullName}</div>
          <div style="font-size:0.875rem;color:var(--muted-fg);margin-top:2px;">${user.email || ''}</div>
          <span style="display:inline-block;margin-top:6px;font-size:0.75rem;padding:2px 10px;border-radius:999px;background:${isAdmin ? 'var(--primary)' : '#6b7280'};color:#fff;">${user.role}</span>
        </div>
      </div>

      <div style="display:grid;gap:0;">
        ${detailRow('Email', user.email || '—')}
        ${detailRow('First Name', user.firstName || '—')}
        ${detailRow('Last Name', user.lastName || '—')}
        ${detailRow('Phone', user.phoneNumber || '—')}
        ${detailRow('Address', user.address || '—')}
        ${detailRow('Registered', formatUserDate(user.createdAt))}
        ${detailRow('Email Confirmed', user.emailConfirmed ? '? Yes' : '? No')}
        ${detailRow('Role', user.role)}
      </div>

      <div style="margin-top:1.25rem;display:flex;justify-content:flex-end;">
        <button onclick="document.getElementById('user-detail-modal').style.display='none'" class="btn btn-sm" style="background:var(--card);border:1px solid var(--border);">Close</button>
      </div>
    </div>
  `;

  modal.style.display = 'flex';
}

function detailRow(label, value) {
  return `
    <div style="display:flex;justify-content:space-between;align-items:flex-start;padding:0.625rem 0;border-bottom:1px solid var(--border);">
      <span style="font-size:0.8125rem;color:var(--muted-fg);font-weight:500;flex-shrink:0;">${label}</span>
      <span style="font-size:0.8125rem;text-align:right;max-width:62%;word-break:break-word;">${value}</span>
    </div>
  `;
}
