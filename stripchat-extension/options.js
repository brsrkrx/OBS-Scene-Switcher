function setConnStatus(state, text) {
  const dot = document.getElementById('conn-dot');
  const label = document.getElementById('conn-text');
  const colors = { ok: '#4CAF50', warn: '#ffd166', bad: '#f44336', neutral: '#888' };
  dot.style.background = colors[state] || colors.neutral;
  label.textContent = text;
}

async function checkConnection() {
  const { serverUrl, token } = await new Promise((resolve) =>
    chrome.storage.sync.get(['serverUrl', 'token'], resolve)
  );

  if (!token) {
    setConnStatus('neutral', 'Not configured — paste a token below');
    return;
  }

  const base = (serverUrl || 'http://localhost:3000').replace(/\/$/, '');

  // checkOnly: true — this just validates the saved token, it must not count toward the
  // server's "is a real StripChat tab connected" tracking (see oss_server.js).
  try {
    const pingRes = await fetch(base + '/api/stripchat-ping', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, checkOnly: true }),
      signal: AbortSignal.timeout(3000)
    });
    if (pingRes.status === 401) {
      setConnStatus('bad', 'Server reachable, but token is wrong');
      return;
    }
    if (!pingRes.ok) {
      setConnStatus('bad', 'Server error (is StripChat enabled in config.json?)');
      return;
    }
  } catch (err) {
    setConnStatus('bad', 'Can’t reach server — is oss_server.js running?');
    return;
  }

  // Token's good and the server's reachable — now find out whether a real StripChat tab is
  // actually connected and on the broadcast page, so a yellow/red state here explains *why*.
  // The username itself comes from the server (config.json), not anything typed in here.
  try {
    const statusRes = await fetch(base + '/status', { signal: AbortSignal.timeout(3000) });
    const data = await statusRes.json();
    if (!data.stripchatExtensionConnected) {
      setConnStatus('bad', 'Not connected — open your StripChat broadcast page in this browser');
    } else if (!data.stripchatExtensionLoggedIn) {
      setConnStatus('warn', 'Connected, but on the wrong page — open stripchat.com/' + (data.stripchatUsername || '<your username>'));
    } else {
      setConnStatus('ok', 'Connected');
    }
  } catch (err) {
    setConnStatus('bad', 'Token is valid, but couldn\'t read connection status');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  chrome.storage.sync.get(['serverUrl', 'token'], (result) => {
    document.getElementById('serverUrl').value = result.serverUrl || 'http://localhost:3000';
    document.getElementById('token').value = result.token || '';
  });
  checkConnection();
});

document.getElementById('recheck').addEventListener('click', async () => {
  const button = document.getElementById('recheck');
  button.disabled = true;
  setConnStatus('neutral', 'Re-checking…');

  // Ask every open StripChat tab's content script to ping the server right now, instead of
  // waiting up to ~20s for its own timer — then re-read /status once those pings land.
  const tabs = await chrome.tabs.query({ url: '*://*.stripchat.com/*' });
  await Promise.all(tabs.map((tab) =>
    chrome.tabs.sendMessage(tab.id, { type: 'oss-stripchat-recheck' }).catch(() => {})
  ));

  await checkConnection();
  button.disabled = false;
});

document.getElementById('save').addEventListener('click', () => {
  const serverUrl = document.getElementById('serverUrl').value.trim() || 'http://localhost:3000';
  const token = document.getElementById('token').value.trim();
  chrome.storage.sync.set({ serverUrl, token }, () => {
    const status = document.getElementById('status');
    status.textContent = 'Saved!';
    setTimeout(() => { status.textContent = ''; }, 2000);
    checkConnection();
  });
});
