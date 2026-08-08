function setConnStatus(state, text) {
  const dot = document.getElementById('conn-dot');
  const label = document.getElementById('conn-text');
  const colors = { ok: '#4CAF50', bad: '#f44336', neutral: '#888' };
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

  const url = (serverUrl || 'http://localhost:3000').replace(/\/$/, '') + '/api/stripchat-ping';
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
      signal: AbortSignal.timeout(3000)
    });
    if (res.status === 401) {
      setConnStatus('bad', 'Server reachable, but token is wrong');
    } else if (res.ok) {
      setConnStatus('ok', 'Connected');
    } else {
      setConnStatus('bad', 'Server error (is StripChat enabled in config.json?)');
    }
  } catch (err) {
    setConnStatus('bad', 'Can’t reach server — is oss_server.js running?');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  chrome.storage.sync.get(['serverUrl', 'token'], (result) => {
    document.getElementById('serverUrl').value = result.serverUrl || 'http://localhost:3000';
    document.getElementById('token').value = result.token || '';
  });
  checkConnection();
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
