# Library Automation and Native Boundaries

Sources: [library](https://playwright.dev/docs/library),
[BrowserType](https://playwright.dev/docs/api/class-browsertype),
[Android](https://playwright.dev/docs/api/class-android),
[AndroidDevice](https://playwright.dev/docs/api/class-androiddevice),
[extensions](https://playwright.dev/docs/chrome-extensions),
[Electron](https://playwright.dev/docs/api/class-electron).

## Standalone library

Prefer Playwright Test for regression suites. A standalone script can use
`chromium`, `firefox` or `webkit` for diagnostics/automation but must own launch,
contexts, timeout policy, assertions, tracing, errors and cleanup. It does not
automatically consume playwright.config.ts or the repository Firefox fixture.

Explicitly close manually created contexts before their browser so artifacts flush.
Use try/finally and propagate failures to the process. Do not close a user-owned
browser/session without understanding the connection's ownership semantics.

`connect` uses the Playwright protocol with compatible client/server versions;
`connectOverCDP` is Chromium-only and lower fidelity. Remote paths/downloads may
belong to the server host. Never assume local file paths or personal profiles are
interchangeable with disposable automated contexts.

## Android WebView

Android automation is experimental and requires a running authorized ADB daemon,
an awake emulator/device and an inspectable WebView. For Chrome automation also
check the official Chrome/flags prerequisites. Select the device by observed serial,
not an arbitrary first connected device. Confirm application package and build.

```ts
import { _android } from "playwright";

const devices = await _android.devices();
const device = devices.find((entry) => entry.serial() === targetSerial);
if (!device) throw new Error("Requested Android device is unavailable");
try {
  const webview = await device.webView({ pkg: targetPackage });
  const page = await webview.page();
  // Exercise and assert the actual installed application's UI here.
  console.log(page.url());
} finally {
  await device.close();
}
```

The snippet requires explicit `targetSerial` and `targetPackage` inputs. Installing
or launching APKs is a separate native action with its own prerequisites. A WebView
DOM test does not automatically exercise software keyboard, system bars, rotation,
native permissions or plugin IPC. Use device screenshots/native input for those
contracts and report what actually ran. An attached context may not support `tap`;
inspect capabilities instead of assuming touch from its physical device.

## Tauri, iOS and other modes

- Browser tests of the static export cover shared frontend behavior, not native
  IPC. Use the Tauri skill for packaging, capabilities and native testing setup.
- Playwright's WebKit and iPhone emulation do not attach to a real iOS WKWebView
  or iOS Simulator app. Native iOS testing requires separate tooling/evidence.
- Electron support is experimental and targets Electron APIs, not Tauri windows.
- Extension tests use bundled Chromium with a persistent context and dedicated
  disposable user-data directory. Do not use the user's real profile. Check current
  channel/extension-loading restrictions and Manifest V3 service worker lifecycle.
- Native/mobile and extension cases are not enabled by this repository's default
  three-browser suite. Configure additional modes only for an actual requested need.
