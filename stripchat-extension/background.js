// Renders the toolbar icon from an emoji instead of shipping PNG files — OffscreenCanvas is
// available in MV3 service workers. Re-run unconditionally at the top level (not just
// onInstalled) since the service worker can be evicted and restarted by the browser.
const TOOLBAR_EMOJI = '💬';

function renderEmojiIcon(emoji, size) {
  const canvas = new OffscreenCanvas(size, size);
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, size, size);
  ctx.font = Math.floor(size * 0.85) + 'px serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(emoji, size / 2, size / 2 + size * 0.05);
  return ctx.getImageData(0, 0, size, size);
}

function setEmojiIcon(emoji) {
  const imageData = {};
  [16, 32, 48, 128].forEach((size) => { imageData[size] = renderEmojiIcon(emoji, size); });
  chrome.action.setIcon({ imageData });
}

setEmojiIcon(TOOLBAR_EMOJI);

// Shows connection status on the toolbar icon so it's visible at a glance without opening
// the popup or the server console — updated from content.js's ping/tip results.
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

chrome.runtime.onInstalled.addListener(() => {
  chrome.action.setBadgeText({ text: '?' });
  chrome.action.setBadgeBackgroundColor({ color: '#888888' });
  chrome.action.setTitle({ title: 'OBS Scene Switcher - StripChat: waiting for a StripChat tab' });
});

chrome.runtime.onMessage.addListener((message) => {
  if (message && message.type === 'oss-stripchat-status') {
    setBadge(!!message.connected, !!message.loggedIn);
  }
});
