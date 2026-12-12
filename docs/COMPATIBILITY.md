# Browser compatibility and manual test matrix

Run over HTTPS or localhost. These are manual acceptance checks. Physical devices and browsers in this table remain unverified until a tester records results. The automated suite exercises browser interactions with test-only hardware fixtures.

| Platform | Browsers to check | Manual exercises |
| --- | --- | --- |
| Windows | Chrome, Edge, Firefox | Keyboard labels and reserved keys, pointer drag and wheel, fullscreen colors, real Windows report, smartctl, USB controller disconnect, media allow and deny, print and install |
| macOS | Safari, Chrome, Firefox | Trackpad, key combinations, fullscreen exit, permissions, headset channels, battery fallback, smartctl import and PDF |
| Android | Chrome, Firefox | Portrait and landscape, multi-touch, camera stop on background, waveform, media denial, storage persistence, JSON download and file picker, install |
| iOS and iPadOS | Safari | Safe widths and zoom, touch grid, available fullscreen fallback, camera and microphone release on tab change, speaker routing, Files import, print, Add to Home Screen |

For each row check a fresh inspection and a buyer reinspection. Export JSON and a QR summary. Read both on a second device and compare changed readings. Test a denied permission, disconnected peripheral, unavailable API, corrupt file and private browsing with restricted storage. Confirm no automatic pass and no external network requests carrying observations. Check local deletion, standalone offline reload after first installation and light/dark keyboard focus. Log OS, browser version, category and outcomes without device IDs.

## Capability rules

- The app uses Web Crypto, IndexedDB and modern JavaScript. An unavailable persistent store produces a warning. Download before closing the tab in that case.
- APIs vary with browser, OS, origin, permissions and hardware. Battery Status, approximate memory and Gamepad API may be absent. A gamepad may require an initial button press. Nonstandard mappings are raw values.
- Mobile browsers can restrict fullscreen. The fallback covers the app viewport. Use a screen’s own controls to check areas covered by browser chrome.
- Visible results use browser data or manual inspection. OS shortcuts, signal processing and event coalescing can affect what the app sees. Browser measurements are not laboratory measurements.
