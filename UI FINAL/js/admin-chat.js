// ============================================
// VERDANT - Admin Chat Panel
// ============================================

const HUB_URL = 'http://localhost:5000/hubs/chat';
let chatConnection = null;
let activeUserId = null;

document.addEventListener('DOMContentLoaded', function () {
  initAdminPage();
  initAdminChat();
});

function initAdminChat() {
  if (typeof signalR === 'undefined') {
    console.warn('SignalR not loaded');
    return;
  }

  const token = localStorage.getItem('authToken');
  if (!token) return;

  chatConnection = new signalR.HubConnectionBuilder()
    .withUrl(HUB_URL, { accessTokenFactory: () => token })
    .withAutomaticReconnect()
    .configureLogging(signalR.LogLevel.Warning)
    .build();

  chatConnection.on('LoadConversationList', renderConversationList);

  chatConnection.on('LoadUserHistory', function (data) {
    activeUserId = data.userId;
    renderChatMessages(data.messages, data.userId);
    // Update header with correct user email from server
    const header = document.getElementById('admin-chat-user-header');
    if (header && data.userEmail) header.textContent = data.userEmail;
    // Refresh conversation list to update unread counts
    chatConnection.invoke('LoadConversationList').catch(console.error);
  });

  chatConnection.on('ReceiveUserMessage', function (msg) {
    // New message arrived — refresh conversation list
    chatConnection.invoke('LoadConversationList').catch(console.error);

    // If this conversation is currently open, append the message
    if (activeUserId === msg.userId) {
      appendAdminMessage(msg);
    } else {
      showNewMessageAlert(msg);
    }
  });

  chatConnection.start()
    .then(function () {
      chatConnection.invoke('LoadConversationList').catch(console.error);
    })
    .catch(function (err) {
      console.warn('Admin chat hub error:', err.message);
    });

  // Send button
  document.getElementById('admin-chat-send-btn').addEventListener('click', sendAdminReply);
  document.getElementById('admin-chat-input').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') sendAdminReply();
  });
}

function renderConversationList(list) {
  const container = document.getElementById('admin-chat-list');
  if (!container) return;

  if (!list || list.length === 0) {
    container.innerHTML = '<div class="admin-chat-empty">No conversations yet.</div>';
    return;
  }

  // Sort: most recent first
  list.sort(function (a, b) {
    return new Date(b.lastSentAt || 0) - new Date(a.lastSentAt || 0);
  });

  container.innerHTML = list.map(function (conv) {
    const isActive = conv.userId === activeUserId;
    const hasUnread = conv.unreadCount > 0;
    const time = conv.lastSentAt ? new Date(conv.lastSentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';
    return `
      <div class="admin-conv-item ${isActive ? 'active' : ''}" onclick="openConversation('${conv.userId}', '${escapeAttr(conv.userEmail)}')">
        <div class="admin-conv-avatar">${(conv.userEmail || '?').charAt(0).toUpperCase()}</div>
        <div class="admin-conv-info">
          <div class="admin-conv-top">
            <span class="admin-conv-email">${escapeHtml(conv.userEmail || conv.userId)}</span>
            <span class="admin-conv-time">${time}</span>
          </div>
          <div class="admin-conv-last">${escapeHtml(conv.lastMessage || '')}</div>
        </div>
        ${hasUnread ? `<span class="admin-conv-badge">${conv.unreadCount}</span>` : ''}
      </div>
    `;
  }).join('');
}

function openConversation(userId, userEmail) {
  activeUserId = userId;

  // Update header
  const header = document.getElementById('admin-chat-user-header');
  if (header) header.textContent = userEmail || userId;

  // Show input
  document.getElementById('admin-chat-compose').style.display = 'flex';

  // Load history
  chatConnection.invoke('LoadUserHistory', userId).catch(console.error);

  // Highlight active item
  document.querySelectorAll('.admin-conv-item').forEach(function (el) {
    el.classList.remove('active');
  });
  const items = document.querySelectorAll('.admin-conv-item');
  items.forEach(function (el) {
    if (el.getAttribute('onclick').includes(userId)) el.classList.add('active');
  });
}

function renderChatMessages(messages, userId) {
  const container = document.getElementById('admin-chat-messages');
  if (!container) return;

  if (!messages || messages.length === 0) {
    container.innerHTML = '<div class="admin-chat-empty-msg">No messages yet.</div>';
    return;
  }

  container.innerHTML = messages.map(function (m) {
    const side = m.isFromAdmin ? 'admin-msg-out' : 'admin-msg-in';
    const time = m.sentAt ? new Date(m.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';
    return `
      <div class="admin-chat-msg ${side}">
        <div class="admin-chat-bubble">${escapeHtml(m.message)}</div>
        <div class="admin-chat-time">${time}</div>
      </div>
    `;
  }).join('');

  container.scrollTop = container.scrollHeight;
}

function appendAdminMessage(msg) {
  const container = document.getElementById('admin-chat-messages');
  if (!container) return;

  const side = msg.isFromAdmin ? 'admin-msg-out' : 'admin-msg-in';
  const time = msg.sentAt ? new Date(msg.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';
  const div = document.createElement('div');
  div.className = `admin-chat-msg ${side}`;
  div.innerHTML = `
    <div class="admin-chat-bubble">${escapeHtml(msg.message)}</div>
    <div class="admin-chat-time">${time}</div>
  `;
  container.appendChild(div);
  container.scrollTop = container.scrollHeight;
}

function sendAdminReply() {
  if (!activeUserId || !chatConnection) return;
  const input = document.getElementById('admin-chat-input');
  const text = input.value.trim();
  if (!text) return;

  chatConnection.invoke('ReplyToUser', activeUserId, text).catch(function (err) {
    console.error('Send reply error:', err);
  });
  input.value = '';
}

function showNewMessageAlert(msg) {
  if (typeof API !== 'undefined' && API.showNotification) {
    API.showNotification('New message from ' + (msg.userEmail || 'user'), 'info');
  }
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeAttr(str) {
  return String(str || '').replace(/'/g, "\\'");
}
