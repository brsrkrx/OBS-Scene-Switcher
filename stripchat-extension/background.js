// Renders the toolbar icon from an emoji instead of shipping PNG files — OffscreenCanvas is
// available in MV3 service workers. Re-run unconditionally at the top level (not just
// onInstalled) since the service worker can be evicted and restarted by the browser.
const TOOLBAR_EMOJI = '💬';

function renderEmojiIcon(emoji, size) {
  const canvas = new OffscreenCanvas(size, size);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas context unavailable in this service worker');
  ctx.clearRect(0, 0, size, size);
  ctx.font = Math.floor(size * 0.85) + 'px serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(emoji, size / 2, size / 2 + size * 0.05);
  return ctx.getImageData(0, 0, size, size);
}

function setEmojiIcon(emoji) {
  try {
    const imageData = {};
    [16, 32, 48, 128].forEach((size) => { imageData[size] = renderEmojiIcon(emoji, size); });
    chrome.action.setIcon({ imageData });
  } catch (err) {
    // Non-fatal — an uncaught error here would otherwise kill the whole service worker's top-level
    // script (badge/status logic included). Falls back to the manifest's default puzzle-piece icon.
    console.warn('[OSS StripChat] Could not render emoji toolbar icon:', err);
  }
}

setEmojiIcon(TOOLBAR_EMOJI);

// Shows connection status on the toolbar icon so it's visible at a glance without opening
// the popup or the server console.
function setBadge(connected, loggedIn) {
  if (connected && loggedIn) {
    chrome.action.setBadgeText({ text: '✓' });
    chrome.action.setBadgeBackgroundColor({ color: '#4CAF50' });
    chrome.action.setTitle({ title: 'OBS Scene Switcher - StripChat: connected' });
  } else if (connected) {
    chrome.action.setBadgeText({ text: '!' });
    chrome.action.setBadgeBackgroundColor({ color: '#ffd166' });
    chrome.action.setTitle({ title: 'OBS Scene Switcher - StripChat: connected, but not logged in' });
  } else {
    chrome.action.setBadgeText({ text: '!' });
    chrome.action.setBadgeBackgroundColor({ color: '#f44336' });
    chrome.action.setTitle({ title: 'OBS Scene Switcher - StripChat: not connected to server' });
  }
}

function setNeutralBadge(title) {
  chrome.action.setBadgeText({ text: '?' });
  chrome.action.setBadgeBackgroundColor({ color: '#888888' });
  chrome.action.setTitle({ title: 'OBS Scene Switcher - StripChat: ' + title });
}

chrome.runtime.onInstalled.addListener(() => setNeutralBadge('waiting for a StripChat tab'));

// Messages from content.js give an instant update while a StripChat tab is actively pinging.
// They're not enough on their own though — if that tab is closed or navigated away, no more
// messages ever arrive and the badge would otherwise stay frozen on whatever it last said. The
// periodic poll below is the source of truth that corrects for that; it doesn't need content.js
// running at all, since the server itself already tracks a 90s ping timeout.
chrome.runtime.onMessage.addListener((message) => {
  if (message && message.type === 'oss-stripchat-status') {
    setBadge(!!message.connected, !!message.loggedIn);
  }
});

async function pollServerStatus() {
  const { serverUrl } = await new Promise((resolve) => chrome.storage.sync.get(['serverUrl'], resolve));
  const base = (serverUrl || 'http://localhost:3000').replace(/\/$/, '');
  try {
    const res = await fetch(base + '/status', { signal: AbortSignal.timeout(3000) });
    if (!res.ok) throw new Error('bad response');
    const data = await res.json();
    if (!data.stripchatEnabled) {
      setNeutralBadge('disabled in config.json');
      return;
    }
    setBadge(!!data.stripchatExtensionConnected, !!data.stripchatExtensionLoggedIn);
  } catch (err) {
    setBadge(false, false);
  }
}

const STATUS_POLL_ALARM = 'oss-stripchat-status-poll';
// Chrome clamps periodInMinutes to a 1-minute floor for packaged extensions — using 1 here
// (rather than relying on the shorter periods sometimes allowed for unpacked/dev extensions)
// so this keeps working the same way if this is ever packaged and published.
chrome.alarms.create(STATUS_POLL_ALARM, { periodInMinutes: 1 });
chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === STATUS_POLL_ALARM) pollServerStatus();
});
pollServerStatus();
