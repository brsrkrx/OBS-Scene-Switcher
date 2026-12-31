# 🎥 OBS Scene Switcher

**Automatic OBS scene switching triggered by tips from Joystick.tv, Chaturbate.com and Stripchat.com**

Transform your cam shows with dynamic, tip-activated scene transitions! Set different OBS scenes for different tip amounts and let your viewers control the show — while you earn more!

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D14.0.0-brightgreen)](https://nodejs.org/)
[![Platform](https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-blue)](#)

---

## 📸 Screenshots

<a href="docs/screenshots/editor-config.png"><img src="docs/screenshots/editor-config.png" width="400" alt="Configuration editor"></a>
<a href="docs/screenshots/editor-theme.png"><img src="docs/screenshots/editor-theme.png" width="400" alt="Theme editor"></a>

---

## ✨ Features

- 🎬 **Automatic Scene Switching** - Scenes change based on tip amounts
- 🎨 **Beautiful Overlays** - Customizable tip notifications with animations
- ⏳ **Scene Switch Progress Bar** - A shrinking countdown bar appears at the bottom of the tip popup during the scene switch delay
- 🎯 **Multiple Platform Support** - Works with Chaturbate, Joystick.tv and Stripchat simultaneously
- 🧪 **Twitch (beta)** - Bits support has been tested with Twitch's mock server, but not confirmed on a live channel
- ⚡ **Real-time Response** - Sub-second latency for instant scene changes
- 🎨 **Theme Editor** - Visual customization - no coding required
- 🔄 **Auto-Install** - WebSocket library installs automatically
- 📱 **Easy Setup** - Visual configuration editor
- 🛡️ **Deduplication** - Prevents duplicate scene switches
- 🔄 **Auto-Update** - Detects new versions at startup and offers to download and apply the update automatically
- 🎨 **Color-coded console** - Platform tags and events are color-coded in the server console for easy reading
- 🗂️ **Profiles** - Save multiple named setups and switch between them instantly — each profile stores scene triggers, settings, and theme
- 🌐 **Cross-Platform** - Works on Windows, macOS, and Linux (Linux not tested)

---

## 🎯 How It Works

```
Viewer Tips → Platform API → Scene Switcher → OBS → Scene Change!
   100 tokens      Real-time      Matches rules    Switches    Show changes
```

**Example:**
1. Viewer tips 100 tokens
2. Server detects tip instantly
3. Checks your rules: "100 tokens = Scene 2"
4. Sends command to OBS
5. Scene switches automatically
6. Optional: Shows custom overlay

**All in under 500ms!** ⚡

---

## 🚀 Quick Start

**Already using an older version?** See [Upgrading from an Older Version](#-upgrading-from-an-older-version).

### **Prerequisites**

- [Node.js](https://nodejs.org/) (v14 or higher) - Click Get Node.js, then download the installer for your OS
- [OBS Studio](https://obsproject.com/) 27.2.4 or newer
- Active streamer account on [Chaturbate](https://chaturbate.com/in/?tour=OT2s&campaign=NO4MR&track=default) and/or [Joystick.tv](https://joystick.tv/t/u/brsrkr?t=20bf6237) and/or [Stripchat](https://stripchat.com/brsrkr/follow-me) <- Affiliate links
- If using Stripchat: a Chromium-based browser (Chrome, Edge, Brave, Vivaldi) to install the companion browser extension in — see [`stripchat-extension/README.md`](stripchat-extension/README.md)

### **Installation**

1. **Download and unpack**
   - Download the zip file
   - Unpack it and place the folder in your desired location

1. **Configure your platforms:**
   - Open `oss_editor.html` in your browser
   - Go to "Server Setup" tab
   - Select platform(s) - (Chaturbate and/or Joystick.tv and/or Stripchat)
   - Follow the guide(s)
   - Click "Download config.json"
   - Place `config.json` you just downloaded in the project folder. NEVER SHARE your config.json file. If others get that info, you need to delete the API URL for Chaturbate and delete the bot in Joystick.tv and make new ones.
   - **If using Stripchat:** also install the companion browser extension — see [`stripchat-extension/README.md`](stripchat-extension/README.md) for setup steps (it watches your chat for tips while you're logged in and streaming normally; without it, no Stripchat tips will come through).

2. **Run the server:**
   
   **Windows:**
   ```bash
   # Double-click START_SERVER_WINDOWS.bat
   # OR run this in a command prompt or PowerShell:
   node oss_server.js
   ```
   
   **Mac/Linux:**
   ```bash
   # Double-click START_SERVER_MAC.command (Mac only)
   # OR run this in Terminal:
   node oss_server.js
   ```
   
   **If a newer version is available:** The server will offer to download and apply the update automatically. Press `Y` to update (the server exits so you can restart fresh) or `n` to skip and continue.

   **If using Joystick.tv:** The server will auto-detect if WebSocket library is missing and offer to install it. Just press Y!

3. **Add to OBS:**
   - Add Browser Source
   - Leave "Local file" unchecked and set URL to `http://127.0.0.1:3000/overlay.html` (the server must be running)
   - Do not add `oss_overlay.html` as a local file — on OBS 33+ it can't reach the server that way
   - Set dimensions: 1920x1080
   - Set Page permissions to "Advanced access to OBS..." <- Very important!

4. **Configure scenes:**
   - Use the editor that opens when the server starts (`http://localhost:3000/editor.html`)
   - Go to "Configuration" tab
   - Set up tip amounts and corresponding scenes
   - Click "Apply Changes to OBS"

**Done!** Tips will now trigger automatic scene switches! 🎉

---

## 🆙 Upgrading from an Older Version

Follow this if you used to open `oss_editor.html` as a file, or added `oss_overlay.html` to OBS as a local file. In the new version the server provides both as web addresses:

| | Old | New |
|---|---|---|
| Editor | Open the `oss_editor.html` file | `http://localhost:3000/editor.html` (opens when the server starts) |
| OBS overlay | Browser Source with "Local file" | Browser Source with URL `http://127.0.0.1:3000/overlay.html` |

**OBS 33 and newer need this change: an overlay added as a local file can no longer connect to the server.**

Your settings and profiles can be copied over, so you don't have to type them in again.

### Before you start

- **Use the same computer and the same browser as before.** Your settings and profiles are stored in the browser, not in the program folder.
- **Keep the program folder where it is.** Replace the files inside it instead of setting up a new folder.
- Make a copy of the whole folder as a backup.

### Step 1: Replace the program files

1. Stop the server if it is running (press `Ctrl+C` in its window, or close the window).
2. Copy the new versions of these files into your folder, replacing the old ones:
   - `oss_server.js`
   - `oss_editor.html`
   - `oss_overlay.html`
3. If you use Stripchat, also copy the `stripchat-extension` folder and set it up — see [`stripchat-extension/README.md`](stripchat-extension/README.md).

Keep your `config.json` (your login details) and `last_applied_config.json` (the settings you last applied).

If the server offered to update when it started and you pressed `Y`, this step is already done. The update from an older version leaves out the Stripchat folder, but if Stripchat is enabled, the new server downloads it when it starts. You still need to set the extension up in your browser.

### Step 2: Start the new server

1. **Windows:** double-click `START_SERVER_WINDOWS.bat`. **Mac:** double-click `START_SERVER_MAC.command`.
2. A few seconds after the log level countdown, the editor opens in your browser at `http://localhost:3000/editor.html`. If an editor page is already open, the server doesn't open another.

The server opens your default browser. If you used a different one for the editor before, that's fine: do step 3 in the old one, and open the new address from a bookmark there later.

**The new editor looks empty. This is expected.** Don't fill in anything, save a profile or import a theme yet. If the new editor already has settings of its own, the old ones are not copied.

### Step 3: Copy your settings

Keep the server running, and do this in the browser you used before:

1. Open the **old** editor page, the one that is a file:
   - If you still have its tab open, reload it.
   - If not, right-click `oss_editor.html` in your folder, choose **Open with**, and pick your browser.
2. The page moves to `http://localhost:3000/editor.html` and asks: *"Copy your saved settings and profiles from the old editor page?"*
3. Click **OK**.
4. Check that your profiles, scene triggers and Server Setup details are there.
5. Bookmark the page. Use this address from now on.

The settings in the old page are not deleted. A custom preview background image (Theme tab) is the one thing that isn't copied, so choose it again if you use one.

### Step 4: Update the overlay in OBS

Each scene collection has its own copy of the overlay, so **repeat this in every scene collection that uses it**.

1. Right-click the overlay's Browser Source and choose **Properties**.
2. Untick **Local file**.
3. Set **URL** to `http://127.0.0.1:3000/overlay.html`
4. Check that width is 1920, height is 1080 and **Page permissions** is "Advanced access to OBS".
5. Click **OK**. If it doesn't connect within a few seconds, open the properties again and click **Refresh cache of current page**.

Make sure the overlay is in every scene you switch between, otherwise alerts and the tip menu don't show there. Add the existing source to those scenes rather than creating a new one.

### Step 5: Check that it works

1. The badge at the top of the editor should show **All Connected**.
2. If your scene names differ between scene collections, click **Import Scene names from OBS** and pick the right ones.
3. Click **Apply Changes to OBS**.
4. Click **Send Test Tip**, enter an amount that triggers a scene, click **OK & Send** and watch OBS switch.

### If something goes wrong

**The old page doesn't move to the new address**
- Check that the server is running and that you replaced all three files, then open the old page again.

**The new editor is empty, and you were not asked to copy**
- Check that you opened the old page in the same browser you used before.
- If you already filled something in or saved a profile in the new editor, the copy is skipped. To start the new editor over: on `http://localhost:3000/editor.html`, press `F12` (Mac: `Cmd+Option+I`), open the **Console** tab, type `localStorage.clear()` and press Enter. This erases only what is in the new editor. Then do step 3 again.

**You clicked Cancel**
- Open the old page again. It asks again as long as the new editor is empty.

**The overlay doesn't connect**
- Check that **Local file** is unticked, the URL is exactly as above and the server is running, then click **Refresh cache of current page**.

---

## 📖 Documentation

### **Complete Guide:**

- 📘 [Configuration Guide](Supplement%20files/CONFIG_GUIDE.md) - Everything about config.json

### **Platform Setup:**

#### **Chaturbate Setup:**

1. Get your Events API token:
   - Visit: https://chaturbate.com/accounts/authtoken/
   - Token name: `Events API` (or anything you like)
   - Scopes: Select **Events API**
   - Click "Generate Auth Token"
   - Copy the **Token URL**

2. In the editor:
   - Enable Chaturbate
   - Paste your token URL
   - Save configuration

#### **Joystick.tv Setup:**

1. Create a bot application:
   - Visit: https://joystick.tv/applications/new
   - Name: `OBS Scene Switcher`
   - Description: `Automatic scene switching`
   - OAuth URL: `http://localhost:3000/callback`
   - Permissions: ✅ **ReceiveStreamEvents** (required!)
   - Create bot and copy Client ID & Secret

2. Install bot on your channel:
   - Go to: https://joystick.tv/applications
   - Find your bot → Click Install
   - Authorize permissions

3. In the editor:
   - Enable Joystick.tv
   - Enter Client ID and Client Secret
   - Save configuration

---

## ⚙️ Configuration

### **config.json Structure:**

```json
{
  "platforms": {
    "chaturbate": {
      "enabled": true,
      "username": "your_username",
      "token": "your_events_api_token"
    },
    "joystick": {
      "enabled": true,
      "clientId": "your_client_id",
      "clientSecret": "your_client_secret"
    }
  },
  "server": {
    "port": 3000
  }
}
```

**Never commit config.json to Git!** It contains your credentials.

---

## 🎨 Customization

### **Visual Theme Editor:**

1. With the server running, open `http://localhost:3000/editor.html`
2. Go to "Theme" tab
3. Customize colors, fonts, animations
4. See live preview
5. Click "Apply changes to OBS"

**Tip:** Use the **Preview Background** section at the bottom of the Theme tab to set a checkerboard background (great for checking transparency) or load a game screenshot to see exactly how alerts will look in context. This is editor-only and doesn't affect the live overlay.

**No coding required!**

---

## 🐛 Troubleshooting

### **Server won't start:**

**Error:** `config.json file not found`
- **Fix:** Download config.json from the editor and place it in the project folder

**Error:** `Cannot find module 'ws'`
- **Fix:** The server should auto-install. If not, run: `npm install ws`

**Error:** `npm not found`
- **Fix:** Install Node.js from https://nodejs.org/

### **Tips not triggering scenes:**

**Chaturbate:**
- ✅ Check token is correct in config.json
- ✅ Verify Events API scope is enabled
- ✅ Check console for connection messages

**Joystick.tv:**
- ✅ Verify bot is installed on your channel
- ✅ Check Client ID and Secret are correct
- ✅ Ensure ReceiveStreamEvents permission is enabled

**Stripchat:**
- ✅ Companion browser extension installed and enabled — see [`stripchat-extension/README.md`](stripchat-extension/README.md)
- ✅ Extension token in the extension's popup matches the one printed by the server on startup
- ✅ Your Stripchat room page is open and you're logged in (the extension's toolbar icon and the editor's Server Setup tab both show live connection/login status)
- ✅ If prompted by the browser for "access to other services on this device" when the Stripchat tab loads, click **Allow** — the extension can't reach the local server otherwise

### **OBS not switching:**

- ✅ Check overlay permissions: "Advanced access to OBS"
- ✅ Verify scene names match exactly (case-sensitive!)
- ✅ Open browser console (F12) for errors

---

## 🤝 Contributing

Contributions are welcome! Here's how:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

### **Ideas for Contributions:**

- 🌐 Additional platform support (Twitch, MyFreeCams, etc.)
- 🎨 New overlay themes
- 🔊 Sound effects for tips
- 🎯 Scene tip collections to switch between

---

## 📜 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- Built with help from [Claude](https://claude.ai/) (Anthropic)
- Inspired by the cam creator community
- Thanks to early testers and contributors!

---

## 📬 Contact & Support

- **Issues:** [GitHub Issues](https://github.com/brsrkrx/OBS-Scene-Switcher/issues)

---

**Made with ❤️ for the streamer community**

*Happy streaming! 🎥✨*
