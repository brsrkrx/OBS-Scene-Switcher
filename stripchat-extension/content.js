// Watches the StripChat chat panel for tip messages and forwards them to the local
// OBS Scene Switcher server. Tip elements carry their data directly as attributes
// (data-message-id / data-username / data-amount), so this never parses chat text —
// works the same regardless of what language StripChat renders in.
(function () {
  const PING_INTERVAL_MS = 20000;
  const seen = new Set();
  let config = { serverUrl: 'http://localhost:3000', token: '' };

  function reportStatus(connected, loggedIn) {
    chrome.runtime.sendMessage({ type: 'oss-stripchat-status', connected, loggedIn: !!loggedIn }).catch(() => {});
  }

  // The account avatar/menu in the site header only renders when logged in — StripChat's own
  // component classes, not translated text, so this holds regardless of UI language.
  function isLoggedIn() {
    return !!document.querySelector('.header-user-menu .avatar');
  }

  // Pinged immediately on load (not just when a tip arrives) so the "this site wants to
  // access other services on this device" (Private Network Access) browser prompt shows up
  // during setup, and the server/editor/toolbar icon reflect connection status right away.
  function pingServer() {
    if (!config.token) return;
    const loggedIn = isLoggedIn();
    fetch(config.serverUrl.replace(/\/$/, '') + '/api/stripchat-ping', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: config.token, loggedIn })
    })
      .then((res) => reportStatus(res.ok, res.ok && loggedIn))
      .catch(() => reportStatus(false, false));
  }

  function sendTip(tip) {
    if (!config.token) return; // not configured yet — see the extension's popup
    fetch(config.serverUrl.replace(/\/$/, '') + '/api/stripchat-tip', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: config.token, id: tip.id, username: tip.username, amount: tip.amount })
    })
      .then((res) => reportStatus(res.ok, isLoggedIn()))
      .catch((err) => { console.warn('[OSS StripChat] Failed to send tip:', err); reportStatus(false, false); });
  }

  function reportIfTip(node) {
    if (!node || node.nodeType !== 1 || !node.classList || !node.classList.contains('tip-message')) return;
    const id = node.dataset.messageId;
    const amount = node.dataset.amount;
    if (!id || !amount || seen.has(id)) return;
    seen.add(id);
    sendTip({ id, username: node.dataset.username || '', amount });
  }

  function attach(container) {
    // Tips already on screen are chat history from before we attached, not new events
    container.querySelectorAll('.tip-message').forEach((el) => {
      if (el.dataset.messageId) seen.add(el.dataset.messageId);
    });
    new MutationObserver((mutations) => {
      for (const m of mutations) m.addedNodes.forEach(reportIfTip);
    }).observe(container, { childList: true });
    console.log('[OSS StripChat] Watching chat for tips');
  }

  function waitForContainer() {
    const existing = document.querySelector('.model-chat-messages-wrapper .messages');
    if (existing) { attach(existing); return; }
    const interval = setInterval(() => {
      const container = document.querySelector('.model-chat-messages-wrapper .messages');
      if (container) {
        clearInterval(interval);
        attach(container);
      }
    }, 1000);
  }

  chrome.storage.sync.get(['serverUrl', 'token'], (result) => {
    if (result.serverUrl) config.serverUrl = result.serverUrl;
    if (result.token) config.token = result.token;

    pingServer();
    setInterval(pingServer, PING_INTERVAL_MS);

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', waitForContainer);
    } else {
      waitForContainer();
    }
  });
})();
