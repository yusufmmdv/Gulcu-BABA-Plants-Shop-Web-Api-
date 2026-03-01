// ============================================
// VERDANT - Live Chat Widget (User Side)
// ============================================

(function () {
  const HUB_URL = 'http://localhost:5000/hubs/chat';
  let connection = null;
  let isOpen = false;

  function getToken() {
    return localStorage.getItem('authToken');
  }

  function isLoggedIn() {
    return !!getToken();
  }

  function formatTime(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  // ---- Build widget HTML ----
  function buildWidget() {
    if (document.getElementById('chat-widget')) return;

    const widget = document.createElement('div');
    widget.id = 'chat-widget';
    widget.innerHTML = `
      <button id="chat-toggle-btn" title="Chat with us">
        <svg id="chat-icon-open" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
        <svg id="chat-icon-close" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display:none"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        <span id="chat-unread-badge" class="chat-unread-badge" style="display:none">!</span>
      </button>
      <div id="chat-box" class="chat-box" style="display:none;">
        <div class="chat-box-header">
          <div class="chat-box-header-info">
            <div class="chat-avatar-sm">G</div>
            <div>
              <strong>G&#252;l&#231;&#252; Baba Support</strong>
              <span>We reply as soon as possible</span>
            </div>
          </div>
          <button id="chat-close-btn" class="chat-header-close">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
        <div id="chat-messages" class="chat-messages"></div>
        <div class="chat-input-row">
          <input id="chat-input" type="text" placeholder="Type your message..." maxlength="500" autocomplete="off">
          <button id="chat-send-btn">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
          </button>
        </div>
      </div>
    `;
    document.body.appendChild(widget);

    document.getElementById('chat-toggle-btn').addEventListener('click', toggleChat);
    document.getElementById('chat-close-btn').addEventListener('click', closeChat);
    document.getElementById('chat-send-btn').addEventListener('click', sendMessage);
    document.getElementById('chat-input').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') sendMessage();
    });
  }

  function toggleChat() {
    isOpen ? closeChat() : openChat();
  }

  function openChat() {
    isOpen = true;
    document.getElementById('chat-box').style.display = 'flex';
    document.getElementById('chat-icon-open').style.display = 'none';
    document.getElementById('chat-icon-close').style.display = 'block';
    document.getElementById('chat-unread-badge').style.display = 'none';

    if (!isLoggedIn()) {
      showNotLoggedIn();
      return;
    }

    if (!connection) {
      initConnection();
    } else if (connection.state === signalR.HubConnectionState.Disconnected) {
      connection.start().catch(function () {
        showConnectError();
      });
    }
  }

  function closeChat() {
    isOpen = false;
    document.getElementById('chat-box').style.display = 'none';
    document.getElementById('chat-icon-open').style.display = 'block';
    document.getElementById('chat-icon-close').style.display = 'none';
  }

  function showNotLoggedIn() {
    const msgs = document.getElementById('chat-messages');
    msgs.innerHTML = `
      <div class="chat-login-notice">
        <p>Please <a href="login.html">log in</a> to chat with us.</p>
      </div>
    `;
  }

  function showConnectError() {
    const msgs = document.getElementById('chat-messages');
    if (msgs) {
      msgs.innerHTML = `
        <div class="chat-login-notice">
          <p>&#128683; Server is unavailable right now.<br>Please try again later.</p>
        </div>
      `;
    }
  }

  function appendMessage(msg) {
    const msgs = document.getElementById('chat-messages');
    const div = document.createElement('div');
    div.className = 'chat-msg ' + (msg.isFromAdmin ? 'chat-msg-admin' : 'chat-msg-user');
    div.innerHTML = `
      <div class="chat-bubble">${escapeHtml(msg.message)}</div>
      <div class="chat-time">${formatTime(msg.sentAt)}</div>
    `;
    msgs.appendChild(div);
    msgs.scrollTop = msgs.scrollHeight;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function sendMessage() {
    const input = document.getElementById('chat-input');
    const text = input.value.trim();
    if (!text || !connection) return;
    connection.invoke('SendMessageToAdmin', text).catch(function (err) {
      console.error('Chat send error:', err);
    });
    input.value = '';
  }

  function initConnection() {
    if (typeof signalR === 'undefined') return;

    connection = new signalR.HubConnectionBuilder()
      .withUrl(HUB_URL, { accessTokenFactory: getToken })
      .withAutomaticReconnect()
      .configureLogging(signalR.LogLevel.Warning)
      .build();

    connection.on('LoadHistory', function (messages) {
      const msgs = document.getElementById('chat-messages');
      msgs.innerHTML = '';
      if (!messages || messages.length === 0) {
        msgs.innerHTML = '<div class="chat-welcome">Hi! How can we help you today?</div>';
        return;
      }
      messages.forEach(appendMessage);
    });

    connection.on('ReceiveMessage', function (msg) {
      appendMessage(msg);
      if (!isOpen && msg.isFromAdmin) {
        document.getElementById('chat-unread-badge').style.display = 'flex';
      }
    });

    connection.start()
      .then(function () {
        const msgs = document.getElementById('chat-messages');
        if (!msgs.innerHTML.trim()) {
          msgs.innerHTML = '<div class="chat-welcome">Hi! How can we help you today?</div>';
        }
      })
      .catch(function (err) {
        console.warn('Chat hub error:', err.message);
        showConnectError();
      });
  }

  // ---- Init ----
  document.addEventListener('DOMContentLoaded', function () {
    buildWidget();
    injectChatStyles();
  });

  function injectChatStyles() {
    if (document.getElementById('chat-widget-styles')) return;
    const style = document.createElement('style');
    style.id = 'chat-widget-styles';
    style.textContent = `
      #chat-widget {
        position: fixed;
        bottom: 28px;
        right: 28px;
        z-index: 9990;
        font-family: 'Segoe UI', Arial, sans-serif;
      }
      #chat-toggle-btn {
        width: 56px;
        height: 56px;
        border-radius: 50%;
        background: #4A7C59;
        color: #fff;
        border: none;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 4px 16px rgba(74,124,89,0.35);
        transition: background 0.2s, transform 0.2s;
        position: relative;
      }
      #chat-toggle-btn:hover { background: #3A6347; transform: scale(1.07); }
      .chat-unread-badge {
        position: absolute;
        top: 2px;
        right: 2px;
        width: 18px;
        height: 18px;
        background: #e53e3e;
        border-radius: 50%;
        font-size: 11px;
        font-weight: 700;
        color: #fff;
        display: flex;
        align-items: center;
        justify-content: center;
        border: 2px solid #fff;
      }
      .chat-box {
        position: absolute;
        bottom: 68px;
        right: 0;
        width: 340px;
        max-height: 480px;
        background: #fff;
        border-radius: 16px;
        box-shadow: 0 8px 32px rgba(45,51,25,0.16);
        display: flex;
        flex-direction: column;
        overflow: hidden;
        border: 1px solid #E2E0D8;
      }
      .chat-box-header {
        background: #4A7C59;
        color: #fff;
        padding: 14px 16px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-shrink: 0;
      }
      .chat-box-header-info {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .chat-avatar-sm {
        width: 36px;
        height: 36px;
        border-radius: 50%;
        background: rgba(255,255,255,0.25);
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 700;
        font-size: 1rem;
        flex-shrink: 0;
      }
      .chat-box-header strong { display: block; font-size: 0.95rem; }
      .chat-box-header span { font-size: 0.75rem; opacity: 0.8; }
      .chat-header-close {
        background: none;
        border: none;
        color: #fff;
        cursor: pointer;
        padding: 4px;
        border-radius: 4px;
        display: flex;
        align-items: center;
        opacity: 0.8;
        transition: opacity 0.2s;
      }
      .chat-header-close:hover { opacity: 1; }
      .chat-messages {
        flex: 1;
        overflow-y: auto;
        padding: 16px;
        display: flex;
        flex-direction: column;
        gap: 8px;
        background: #FAFAF7;
      }
      .chat-welcome {
        text-align: center;
        color: #9A9E8A;
        font-size: 0.9rem;
        padding: 20px 0;
      }
      .chat-login-notice {
        text-align: center;
        padding: 20px;
        color: #6B6F5E;
        font-size: 0.9rem;
      }
      .chat-login-notice a { color: #4A7C59; font-weight: 600; }
      .chat-msg { display: flex; flex-direction: column; max-width: 80%; }
      .chat-msg-user { align-self: flex-end; align-items: flex-end; }
      .chat-msg-admin { align-self: flex-start; align-items: flex-start; }
      .chat-bubble {
        padding: 9px 13px;
        border-radius: 14px;
        font-size: 0.9rem;
        line-height: 1.4;
        word-break: break-word;
      }
      .chat-msg-user .chat-bubble { background: #4A7C59; color: #fff; border-bottom-right-radius: 4px; }
      .chat-msg-admin .chat-bubble { background: #E8F0E3; color: #2D3319; border-bottom-left-radius: 4px; }
      .chat-time { font-size: 0.7rem; color: #9A9E8A; margin-top: 2px; }
      .chat-input-row {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 10px 12px;
        border-top: 1px solid #E2E0D8;
        background: #fff;
        flex-shrink: 0;
      }
      .chat-input-row input {
        flex: 1;
        padding: 8px 12px;
        border: 1px solid #E2E0D8;
        border-radius: 20px;
        font-size: 0.9rem;
        background: #FAFAF7;
        color: #2D3319;
        outline: none;
        transition: border-color 0.2s;
      }
      .chat-input-row input:focus { border-color: #4A7C59; }
      #chat-send-btn {
        width: 36px;
        height: 36px;
        border-radius: 50%;
        background: #4A7C59;
        color: #fff;
        border: none;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        transition: background 0.2s;
      }
      #chat-send-btn:hover { background: #3A6347; }
      @media (max-width: 480px) {
        #chat-widget { bottom: 16px; right: 16px; }
        .chat-box { width: calc(100vw - 32px); right: 0; }
      }
    `;
    document.head.appendChild(style);
  }
})();
