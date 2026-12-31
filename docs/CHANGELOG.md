# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.2.0] - 2026-12-31

Everything since 1.1.4-beta.1.

### ⚠️ Read before updating
- **The editor now opens at a new address, and looks empty the first time.** Your settings are not lost. Before filling in anything, open the `oss_editor.html` file from your program folder in the browser you used before, and click OK when asked to copy
- **In OBS, the overlay should now be added by URL** (`http://127.0.0.1:3000/overlay.html`) instead of as a local file. OBS 33 and newer require it
- **Stripchat now needs the companion browser extension.** The server downloads the `stripchat-extension` folder if it is missing; you add it to your browser once
- Full steps: [Upgrading from an Older Version](https://github.com/brsrkrx/OBS-Scene-Switcher#-upgrading-from-an-older-version)

### Added
- 🎯 **Main Goal** - Set a token goal and a goal scene. Each site you tick counts toward it separately, switches to the goal scene when it gets there, and has its own Reset button
- 🗂️ **Profiles** - Save multiple named setups and switch between them instantly
- 🧩 **Stripchat browser extension** - Reads tips from your own chat while you broadcast, with connection status
- 🖥️ **The editor opens by itself** when the server starts, unless it is already open
- ✨ **Blink setting** - The blink on scene switches can now be turned off

### Changed
- The lowest supported OBS version is 27.2.4
- More detailed tip logging at log level 2

### Fixed
- Overlay could not connect to the server on OBS 33 and newer
- Chaturbate polling address was malformed, which could cause missed events
- Tips that arrived while the overlay was disconnected are now delivered when it reconnects
- Applied settings were not reloaded after a server restart
- Importing a theme did not apply all of its settings
- Credentials are saved as you type, and the profile list shows the last applied profile after a reload

### Known issues
- A Chaturbate tip sent about a second after the viewer enters can be missed
- Twitch is in beta: tested with Twitch's mock server, not confirmed on a live channel

---

## [1.1.4-beta.4] - 2026-12-31

### Fixed
- The automatic update now downloads the `stripchat-extension` folder
- If Stripchat is enabled and extension files are missing, the server downloads them when it starts. This also covers installs updated from an older version

### Good to know
- After an update that changes the extension, click reload for it on your browser's extensions page
- Updating from 1.1.4-beta.2 or earlier? Read the [1.1.4-beta.3 notes](https://github.com/brsrkrx/OBS-Scene-Switcher/releases/tag/v1.1.4-beta.3) first: the editor and overlay have new addresses

---

## [1.1.4-beta.3] - 2026-12-31

### ⚠️ Read before updating
- **The editor and overlay are now served by the server.** OBS 33 and newer need the overlay added by URL instead of as a local file. Follow [Upgrading from an Older Version](https://github.com/brsrkrx/OBS-Scene-Switcher#-upgrading-from-an-older-version) to keep your settings and profiles
- **Stripchat now needs the companion browser extension.** The automatic update does not download it — get the `stripchat-extension` folder from the release zip

### Added
- 🎯 **Main Goal** - Set a token goal and a goal scene. Each site you tick counts toward it separately, switches to the goal scene when it gets there, and has its own Reset button. Totals are kept between restarts, and the settings are saved in profiles
- 🧩 **Stripchat browser extension** - Reads tips from your own chat while you broadcast, with connection status in the browser, the editor and the server console
- 🖥️ **The editor opens by itself** when the server starts, unless it is already open
- ✨ **Blink setting** - The blink on scene switches can now be turned off

### Changed
- The editor is at `http://localhost:3000/editor.html` and the overlay at `http://127.0.0.1:3000/overlay.html`
- The lowest supported OBS version is 27.2.4
- More detailed tip logging at log level 2

### Fixed
- Overlay could not connect to the server on OBS 33 and newer
- Chaturbate polling address was malformed, which could cause missed events
- Tips that arrived while the overlay was disconnected are now delivered when it reconnects
- Applied settings were not reloaded after a server restart
- Importing a theme did not apply all of its settings

### Known issues
- A Chaturbate tip sent about a second after the viewer enters can be missed
- The new setup has not yet been tested on Windows

---

## [1.1.4-beta.2] - 2026-06-19

### Added
- 🗂️ **Profiles** - Save multiple named setups and switch between them instantly from the Configuration tab. Each profile stores your scene triggers, general settings, and theme — great for having different shows with different tip menus and looks ready to go

### Fixed
- 💾 **Credentials now auto-save to browser storage as you type** — previously, the active tab and other session state would not be remembered on a fresh browser profile (e.g. a different machine) because credentials were never persisted until a file download. Filling in any credential field now immediately saves it to localStorage
- 🗂️ **Profile dropdown now correctly reflects last applied setup on reload** — previously, loading a profile without applying it to OBS would cause the dropdown to show the wrong profile name after a page reload

---

## [1.1.4-beta.1] - 2026-06-02

### Added
- 🎨 **Color-coded console output** - Each platform tag (`[CHATURBATE]`, `[JOYSTICK]`, etc.) is now printed in its own color (orange, teal, maroon, purple), with the rest of the log line in white. User enter/leave events remain green/red and also show the platform tag in its color
- 🔌 **Chaturbate connection recovery log** - Server now prints a confirmation message when Chaturbate polling resumes successfully after an error

### Changed
- 🖱️ **Drag-to-reorder** in the editor now only activates when hovering over the drag handle (⠿), not the entire row
- 📌 **Sticky column headers** in the editor — the "Tip Amount / OBS Scene Name / Return / ..." header row now stays visible at the top of the panel while scrolling through long trigger lists

### Fixed
- Corrected a typo in the Joystick.tv userEnter console log (`JOYSTICK]` → `[JOYSTICK]`)

---

## [1.1.3] - 2026-05-12

### Added
- 🖼️ **Preview Background Options** - A new "Preview Background" section at the bottom of the Theme tab lets you change the editor preview's background without affecting the live overlay
  - **Checkerboard** mode shows a gray checkerboard grid so transparent elements are easy to spot
  - **Image** mode lets you load any image (e.g. a game screenshot) to see how alerts look over real content
  - Selection and loaded image persist across page reloads via localStorage
- 🔔 **Beta Updates** - Option to opt in to pre-release/beta updates from within the editor
- 🔗 **Affiliate links** added to README and editor About page

### Fixed
- 🔌 Updated Joystick.tv WebSocket API address to `wss://api.joystick.tv/cable`

### Changed
- 🎨 Updated editor icon

---

## [1.1.2] - 2026-03-22

### Fixed
- Auto-updater no longer fails with HTTP 404 when CHANGELOG.md is not present at the repo root
- Command window now stays open after server stops on Windows, so the log can be read before closing
- Console now shows which scene is triggered when a tip matches a configured scene trigger

---

## [1.1.1] - 2026-03-19

### Added
- Auto-install of Node.js on Windows when starting the server for the first time, matching the existing Mac behavior

### Fixed
- Ticker transparency rendering issue
- Apply to OBS button now correctly glows when activating/deactivating triggers and when reordering them

### Changed
- Supplemental files (CHANGELOG, CONFIG_GUIDE, config.example.json, release script, screenshots) moved into a `Supplement files/` folder for a cleaner project root
- `last_applied_config.json` removed from git tracking

### Documentation
- README updated with more information and clearer setup instructions

---

## [1.1.0] - 2026-03-14

### Added
- ⏳ **Scene Switch Delay Progress Bar** - A shrinking progress bar now appears at the bottom of the tip popup during the scene switch delay, giving viewers a visual countdown before the scene changes
  - Respects the existing Progress Bar Enabled/Disabled theme setting
  - Matches the popup's border radius and uses the same gradient and glow as the return bar
  - Shimmer effect applies if shimmer is enabled in the theme
  - Visible in the editor preview with a looping countdown animation
- 🔄 **Auto-Update** - When a newer version is detected at startup, the server now prompts to download and apply the update automatically
  - Downloads source files directly from the GitHub release tag — no zip extraction needed
  - Preserves `config.json` and `last_applied_config.json` (user data is never overwritten)
  - Restores execute permissions on `START_SERVER_MAC.command` after updating
  - Falls back gracefully with a manual download link if the update fails

### Fixed
- 🕐 **Popup Duration with Long Switch Delays** - When the scene switch delay exceeds the standard alert display time, the popup now stays visible for the full delay duration instead of disappearing early
- 🔁 **Ticker Separator at Loop Point** - The tip menu ticker now shows the separator before the first entry so the repeating loop has a visible divider at the wrap-around point

---

## [1.0.0] - 2026-02-22

### Added
- 🎯 **Dual Platform Support** - Works with both Chaturbate AND Joystick.tv simultaneously
- 🔄 **Auto-Install System** - WebSocket library installs automatically when needed
- 📱 **config.json System** - Clean configuration file instead of editing code
- 🎨 **Visual Configuration Editor** - No code editing required
- 📘 **Comprehensive Documentation** - Multiple detailed guides
- ✅ **Smart Validation** - Checks config.json on startup with helpful errors
- 🛡️ **Platform Toggle UI** - Visual platform selection in editor
- 📍 **Direct Links** - All setup pages link directly to correct URLs
- 🎯 **Automatic Detection** - Server detects missing dependencies and offers to install

### Changed
- 🔧 Unified server now reads from config.json instead of hard-coded values
- 📖 All documentation updated for new config system
- 🚀 Installation process simplified significantly

### Improved
- ⚡ Better error messages with clear instructions
- 🎨 Enhanced UI in editor with visual platform toggles
- 📝 Chaturbate token generation instructions added to editor
- 🔄 Joystick.tv bot creation flow improved with step-by-step guide

### Security
- 🔒 config.json excluded from Git by default
- 🛡️ Credentials never committed to repository
- ⚠️ Clear warnings about keeping secrets safe

### Documentation
- 📘 CONFIG_GUIDE.md - Complete config.json documentation
- 🔧 AUTO_INSTALL_GUIDE.md - WebSocket auto-install explanation
- 📍 NPM_LOCATION_GUIDE.md - Understanding node_modules
- 🎓 MOVING_TO_CLAUDE_CODE.md - Guide for using Claude Code
- 🐙 GITHUB_SETUP_GUIDE.md - Complete GitHub setup tutorial

## [0.2.0] - 2026-02-20

### Added
- 🎬 Initial dual-platform support
- 🎨 Theme customization system
- 📊 Event deduplication
- 🌐 Cross-platform compatibility

### Changed
- Complete rewrite from v1.x
- Modern architecture

## [0.1.0] - 2026-02-15

### Added
- Initial release
- Basic Chaturbate support
- Simple scene switching
- Basic overlay

---

## Version Format

**[MAJOR.MINOR.PATCH]**

- **MAJOR:** Breaking changes, major features
- **MINOR:** New features, backwards compatible
- **PATCH:** Bug fixes, small improvements

---

## Categories

- **Added:** New features
- **Changed:** Changes to existing features
- **Deprecated:** Soon-to-be removed features
- **Removed:** Removed features
- **Fixed:** Bug fixes
- **Security:** Security improvements
- **Documentation:** Documentation changes
- **Improved:** Performance/quality improvements
