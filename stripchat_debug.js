// Standalone diagnostic for the StripChat "Failed to fetch" issue.
// Launches Edge/Chrome/Brave visibly with DevTools open, using the same setup
// (cookies, temp profile) as the real integration, but leaves it open for manual
// inspection instead of running headless/off-screen and polling automatically.
//
// Usage:
//   node stripchat_debug.js <your_stripchat_username> [path_to_browser_exe]
//
// The optional second argument forces a specific browser (e.g. to test Vivaldi
// instead of whichever browser would normally be auto-detected first):
//   node stripchat_debug.js brsrkr "C:\Users\you\AppData\Local\Vivaldi\Application\vivaldi.exe"
//
// Once it opens, go to the Network tab in DevTools, then in the Console run:
//   fetch('/api/front/v2/models/username/<username>/cam').then(r => console.log(r.status))
// Click the failed request in the Network tab to see Chrome's actual failure reason.
//
// If a stripchat_cookies.json file exists next to this script (exported from a logged-in
// session via the "Cookie-Editor" browser extension: click its icon on stripchat.com, then
// Export > Export as JSON), those cookies are loaded into the automated browser too.

const fs = require('fs');
const path = require('path');
const os = require('os');
const puppeteer = require('puppeteer-core');

const username = process.argv[2];
const forcedBrowserPath = process.argv[3];
if (!username) {
  console.error('Usage: node stripchat_debug.js <your_stripchat_username> [path_to_browser_exe]');
  process.exit(1);
}

const BROWSER_PATHS = {
  darwin: [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
    '/Applications/Vivaldi.app/Contents/MacOS/Vivaldi',
    '/Applications/Chromium.app/Contents/MacOS/Chromium'
  ],
  win32: [
    path.join(process.env['ProgramFiles'] || 'C:\\Program Files', 'Google\\Chrome\\Application\\chrome.exe'),
    path.join(process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)', 'Google\\Chrome\\Application\\chrome.exe'),
    path.join(process.env['ProgramFiles'] || 'C:\\Program Files', 'Microsoft\\Edge\\Application\\msedge.exe'),
    path.join(process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)', 'Microsoft\\Edge\\Application\\msedge.exe'),
    path.join(process.env['ProgramFiles'] || 'C:\\Program Files', 'BraveSoftware\\Brave-Browser\\Application\\brave.exe'),
    path.join(process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)', 'BraveSoftware\\Brave-Browser\\Application\\brave.exe'),
    path.join(process.env['LOCALAPPDATA'] || '', 'Vivaldi\\Application\\vivaldi.exe'),
    path.join(process.env['ProgramFiles'] || 'C:\\Program Files', 'Vivaldi\\Application\\vivaldi.exe')
  ],
  linux: [
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/microsoft-edge',
    '/usr/bin/chromium-browser',
    '/usr/bin/chromium',
    '/usr/bin/vivaldi'
  ]
};

function findChromiumExecutable() {
  const candidates = BROWSER_PATHS[process.platform] || [];
  for (const candidate of candidates) {
    if (candidate && fs.existsSync(candidate)) return candidate;
  }
  return null;
}

// Converts a Cookie-Editor JSON export into Puppeteer's CookieParam shape
function normalizeExportedCookie(c) {
  const sameSiteMap = { strict: 'Strict', lax: 'Lax', no_restriction: 'None' };
  const cookie = {
    name: c.name,
    value: c.value,
    domain: c.domain,
    path: c.path || '/',
    secure: !!c.secure,
    httpOnly: !!c.httpOnly
  };
  if (c.expirationDate) cookie.expires = c.expirationDate;
  const mapped = sameSiteMap[String(c.sameSite || '').toLowerCase()];
  if (mapped) cookie.sameSite = mapped;
  return cookie;
}

function loadExportedCookies() {
  const cookieFile = path.join(__dirname, 'stripchat_cookies.json');
  if (!fs.existsSync(cookieFile)) return [];
  try {
    const raw = JSON.parse(fs.readFileSync(cookieFile, 'utf8'));
    const cookies = raw.map(normalizeExportedCookie);
    console.log(`Loaded ${cookies.length} cookies from stripchat_cookies.json`);
    return cookies;
  } catch (e) {
    console.error('Failed to parse stripchat_cookies.json:', e.message);
    return [];
  }
}

(async () => {
  const executablePath = forcedBrowserPath || findChromiumExecutable();
  if (!executablePath || !fs.existsSync(executablePath)) {
    console.error('Browser not found:', executablePath || '(none detected)');
    process.exit(1);
  }
  console.log('Using browser:', executablePath);

  const browser = await puppeteer.launch({
    executablePath,
    headless: false,
    devtools: true,
    // Same profile dir oss_server.js uses — so a login done here (or here open-and-poke)
    // carries over into the real off-screen server run instead of being a separate session.
    userDataDir: path.join(os.tmpdir(), 'oss-stripchat-profile'),
    args: ['--no-sandbox']
  });

  const page = await browser.newPage();

  page.on('requestfailed', (req) => {
    const failure = req.failure();
    console.log('REQUEST FAILED:', req.url(), '—', failure ? failure.errorText : 'unknown');
  });

  await page.setCookie(
    { name: 'age_verified', value: '1', domain: '.stripchat.com', path: '/' },
    { name: 'platform', value: 'desktop', domain: '.stripchat.com', path: '/' },
    ...loadExportedCookies()
  );

  await page.goto('https://stripchat.com/' + username, { waitUntil: 'domcontentloaded' });

  console.log('\nPage loaded. DevTools is open — go to the Network tab, then in the Console run:');
  console.log(`  fetch('/api/front/v2/models/username/${username}/cam').then(r => console.log(r.status))`);
  console.log('\nLeaving the browser open. Close the window manually when done, or Ctrl+C this script.');
})();
