// Watches the StripChat chat panel for tip messages and forwards them to the local
// OBS Scene Switcher server. Tip elements carry their data directly as attributes
// (data-message-id / data-username / data-amount), so this never parses chat text —
// works the same regardless of what language StripChat renders in.
(function () {
  const PING_INTERVAL_MS = 20000;
  const seen = new Set();
  let config = { serverUrl: 'http://localhost:3000', token: '', username: '' };

  // If the extension gets reloaded/updated while this content script instance is still alive on
  // the page (e.g. during development), chrome.runtime.sendMessage throws synchronously instead
  // of returning a rejected promise — so .catch() alone doesn't cover it, it needs a try/catch too.
  // Harmless either way: the page just needs a refresh to pick up the reloaded extension.
  function reportStatus(connected, loggedIn) {
    try {
      chrome.runtime.sendMessage({ type: 'oss-stripchat-status', connected, loggedIn: !!loggedIn }).catch(() => {});
    } catch (err) {
      // extension context invalidated — ignore, see comment above
    }
  }

  // Two checks combined, both required — reported as "loggedIn" downstream:
  //  1. URL path matches stripchat.com/<username> exactly (not /<username>/profile etc., and
  //     not some other model's room). Country-specific domains like no.stripchat.com don't
  //     change the path, so this still works after a geoblock redirect; the manifest's
  //     *.stripchat.com match pattern already covers every such subdomain, for any model in
  //     any country. The username comes from the server's ping response (config.json already
  //     has it — no reason to duplicate it into the extension's own settings).
  //  2. The account avatar/menu in the site header is present — this is what actually confirms
  //     you're logged in, since the URL alone would still match while logged out (the room page
  //     is publicly viewable). This element is part of the persistent top nav, not a tab panel,
  //     so unlike an earlier attempt (a members-panel element that mounted/unmounted as
  //     StripChat's own UI switched tabs, flickering even while steadily on the right page) it
  //     shouldn't flap.
  function isOnBroadcastPage() {
    if (!config.username) return true; // not known yet — see comment on pingServer() below
    // Anchored so /brsrkr/profile, /brsrkr/videos, etc. don't count as the broadcast page —
    // only /brsrkr or /brsrkr/ (with nothing else after the username) matches.
    const escapedUsername = config.username.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const pattern = new RegExp('^/' + escapedUsername + '/?$');
    const onRightUrl = pattern.test(location.pathname.toLowerCase());
    if (!onRightUrl) return false;
    return !!document.querySelector('.header-user-menu .avatar');
  }

  // Pinged immediately on load (not just when a tip arrives) so the "this site wants to
  // access other services on this device" (Private Network Access) browser prompt shows up
  // during setup, and the server/editor/toolbar icon reflect connection status right away.
  //
  // config.username is seeded from chrome.storage.local before this ever runs (see bottom of
  // file), specifically so a *fresh* content script instance (new tab, full page reload/
  // navigation, extension reload) already knows it immediately — otherwise every such reload
  // would fall back to the permissive "true" default below for a full PING_INTERVAL_MS before
  // self-correcting, which made a manually-triggered re-check unreliable right after navigating.
  function pingServer() {
    if (!config.token) return Promise.resolve();
    const loggedIn = isOnBroadcastPage();
    return fetch(config.serverUrl.replace(/\/$/, '') + '/api/stripchat-ping', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: config.token, loggedIn })
    })
      .then((res) => {
        if (!res.ok) { reportStatus(false, false); return; }
        return res.json().then((data) => {
          if (data.username && data.username !== config.username) {
            config.username = data.username;
            chrome.storage.local.set({ username: data.username });
          }
          reportStatus(true, loggedIn);
        }).catch(() => reportStatus(true, loggedIn));
      })
      .catch(() => reportStatus(false, false));
  }

  // Lets the extension popup's "Re-check" button force an immediate ping instead of waiting
  // up to PING_INTERVAL_MS — sendResponse only fires after the ping actually completes, so the
  // popup can safely re-read /status right after and see a fresh result, not a stale one.
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message && message.type === 'oss-stripchat-recheck') {
      pingServer().then(() => sendResponse({ done: true }));
      return true; // keep the message channel open for the async sendResponse above
    }
  });

  function sendTip(tip) {
    if (!config.token) return; // not configured yet — see the extension's popup
    fetch(config.serverUrl.replace(/\/$/, '') + '/api/stripchat-tip', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: config.token, id: tip.id, username: tip.username, amount: tip.amount })
    })
      .then((res) => reportStatus(res.ok, isOnBroadcastPage()))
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

    // Cached locally (not chrome.storage.sync, which is for user-entered settings) from a
    // previous ping's response — see pingServer() — so it's known immediately on this fresh
    // load instead of only after this instance's own first round-trip to the server.
    chrome.storage.local.get(['username'], (localResult) => {
      if (localResult.username) config.username = localResult.username;

      pingServer();
      setInterval(pingServer, PING_INTERVAL_MS);
    });

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', waitForContainer);
    } else {
      waitForContainer();
    }
  });
})();
