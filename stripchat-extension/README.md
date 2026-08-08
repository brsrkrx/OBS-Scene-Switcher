# StripChat Tip Reader (browser extension)

Reads tips out of your StripChat room's chat while you're normally logged in and broadcasting, and forwards them to your local OBS Scene Switcher server. Replaces the earlier off-screen automated-browser approach — no separate browser process, no login/cookie maintenance, and it isn't affected by StripChat's Cloudflare bot protection since it's running in your real browser session.

## Install (unpacked extension)

1. Open `chrome://extensions` (or `edge://extensions` on Edge, `vivaldi://extensions` on Vivaldi).
2. Turn on **Developer mode** (top right).
3. Click **Load unpacked** and select this `stripchat-extension` folder.
4. Pin the extension (puzzle-piece icon in the toolbar → pin) so it's easy to reach — it shows up as a 💬 icon.

## Configure

1. Start `oss_server.js` with StripChat enabled in `config.json`. On first run it prints a line like:
   ```
   🔑 StripChat extension token: a1b2c3...
   ```
2. Click the extension's toolbar icon, paste that token into **Token**, confirm **Server URL** matches your server (default `http://localhost:3000`), and click **Save**.
3. Go to your StripChat room page (as the model, logged in as normal). Open DevTools Console (F12) and confirm you see `[OSS StripChat] Watching chat for tips`.

That's it — tips will now flow into the overlay as they happen. If the server's token ever changes (e.g. you delete it from `config.json`), update it here too.

## "This site wants to access other services on this device" prompt

The first time the extension connects, your browser will likely show a permission prompt on the StripChat tab along the lines of *"stripchat.com wants to access other services on this device"* (wording varies by language/browser). This is the browser's **Private Network Access** protection — it appears because the extension is reaching from the public StripChat page into your local server (`localhost`). It shows up immediately when the page loads (the extension pings the server right away, deliberately, so this prompt happens during setup instead of catching you off guard on your first real tip).

**Click Allow.** If you click Deny, ping/tip requests will fail silently — the toolbar icon and editor status will show "not connected" — until you allow it. If your browser ever resets site permissions, this prompt can reappear; if tips that were previously working suddenly stop, check for it.

## Checking it's connected

There are three states, updated every ~20 seconds: not connected (no StripChat tab reporting in), connected but not logged in (the page is open but nobody's signed in — tips will be missed), and fully connected. This shows up in four places:
- **Toolbar icon**: green "✓" badge means connected and logged in; yellow "!" means connected but not logged in; red "!" means the extension can't reach the server at all (server offline, wrong token, or the permission prompt above was denied); grey "?" means no StripChat tab has connected yet this session.
- **Editor** (Server Setup → StripChat Configuration): a colored dot + status line, plus a warning banner and an override on the main connection badge when something's wrong.
- **Extension popup**: click the toolbar icon for the same status, checked independently of whether a StripChat tab happens to be open.
- **Server console**: logs `🟢 [STRIPCHAT] Browser extension connected` / `🔴 [STRIPCHAT] Browser extension disconnected`, and separately `🟢`/`⚠️` for logged-in state changes.

"Logged in" is detected by the presence of the account avatar/menu in StripChat's page header (`.header-user-menu .avatar`) — a structural CSS class, not anything tied to a specific account, so it works for whoever's logged in.
