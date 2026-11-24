# Platform Compatibility

Read when adding/replacing a dependency, plugin, native API, CSS/JS feature, or
when claiming support for Windows, macOS, Linux, Android or iOS.

## Support policy

"All platforms" means the supported targets and WebView baselines below, not every
historical OS version. A library can be cross-platform and still require a modern
WebView, a native plugin, or platform-specific permissions.

## Frontend baseline

Next.js 16 supports modern browsers with this Browserslist target, now explicit in
`package.json`:

- Chrome 111+
- Edge 111+
- Firefox 111+
- Safari 16.4+

The static export runs in the system WebView, so the effective minimum is the
WebView version shipped with the OS or updatable runtime.

| Target | Minimum practical baseline | Notes |
| --- | --- | --- |
| Windows | Windows 10 1809+ / Windows 11 with Evergreen WebView2 (Edge 111+) | WebView2 bootstrapper is the Tauri default. Verify the installed runtime. |
| macOS | 13.3+ (Safari/WKWebView 16.4+) | `bundle.macOS.minimumSystemVersion` is set to `13.3`. |
| iOS/iPadOS | 16.4+ (WKWebView Safari 16.4+) | `bundle.iOS.minimumSystemVersion` is set to `16.4`. |
| Android | 8.0+ / API 26 with an updated Android System WebView/Chrome 111+ | `bundle.android.minSdkVersion` is `26`; WebView updates are controlled by the device/Play. |
| Linux | WebKitGTK 4.1 / 2.40+ (distribution-provided) | Tauri uses `webkit2gtk-4.1`; older distro packages may not reach the JS/CSS baseline. |
| Browser preview | Current Chrome/Edge/Firefox/Safari | The current Items store uses localStorage here too. |

If an older OS/WebView is required, provide a separate supported baseline and test
it; do not lower the declared minimum without verifying the actual UI.

## Frontend libraries

The following are browser/WebView libraries and do not add platform-specific native
code. They inherit the baseline above:

- React / React DOM, Next.js App Router static export
- Mantine core/hooks and Lucide React
- Zod, React Hook Form and `@hookform/resolvers`
- TanStack Query, Zustand
- i18next / react-i18next
- Motion (`motion@14.14.0`)
- Firebase modular Web SDK (opt-in): Auth, Firestore, Storage, Functions client and
  optional RTDB. See [Firebase integration](firebase.md) for WebView/Auth limits;
  unit/emulator tests do not establish native or cloud-provider runtime behavior.

Motion uses modern Web Animations/ScrollTimeline where available and falls back to
JavaScript. `AnimateView`/native View Transitions have additional WebView support
requirements; use it as progressive enhancement. localStorage is available in the
WebView but can be unavailable/limited in private or restricted contexts; the persisted
Zustand stores keep a browser-safe adapter and surface write failures to the caller.

## Build prerequisites by target

Architecture targets, environment loading, identity synchronization and signing
connections are documented in [native setup](native-setup.md).

- **Windows:** Microsoft C++ Build Tools and Evergreen WebView2. The default
  `webviewInstallMode` downloads the bootstrapper. MSI builds also require the
  VBSCRIPT optional Windows feature.
- **macOS:** Xcode/Command Line Tools and Rust; the configured minimum is macOS 13.3.
- **Linux:** `libwebkit2gtk-4.1-dev`, build tools, `libxdo`, OpenSSL, AppIndicator
  and librsvg development packages from the Tauri prerequisites; use a distro with
  WebKitGTK 2.40+.
- **Android:** Android Studio/SDK/Platform-Tools/NDK/Build-Tools/Command-line Tools,
  `JAVA_HOME`, `ANDROID_HOME`, `NDK_HOME`, and the four Android Rust targets.
  The native project is included; see [build distribution](build-distribution.md)
  for pinned SDK/NDK versions and commands.
- **iOS:** macOS with Xcode (not only Command Line Tools), CocoaPods, and the three
  iOS Rust targets. The native project is included; initialization is only needed
  when deliberately regenerating scaffolding.

## Tauri and native plugins

| Component | Platforms | Constraint |
| --- | --- | --- |
| Tauri 2 core/API | Windows, macOS, Linux, Android, iOS | Target-specific toolchains/SDKs are required to build. |
| `tauri-plugin-sql` SQLite | Windows, macOS, Linux, Android, iOS | Available for future native data; no database is loaded by the Items feature. |
| `tauri-plugin-log` | Windows, macOS, Linux, Android, iOS | File/terminal targets vary; logging must not hide the original error. |
| `tauri-plugin-opener` | Windows, macOS, Linux, Android, iOS | Mobile only opens URLs; the adapter allows only `http:`/`https:`. |
| `lib/platform/runtime.ts` | All | `isTauri()` distinguishes native WebView from browser preview. |

Desktop-only plugins are intentionally not installed:

- Window State
- Single Instance
- Updater
- Autostart
- Global Shortcut
- Positioner
- CLI / Process / Shell (unless a future feature explicitly needs them)

Do not add a desktop-only plugin to a shared capability without gating it by
`platforms` and verifying the mobile build.

## Data and platform boundaries

- Browser preview and Tauri desktop/mobile both use the persisted Zustand
  `template.items` localStorage envelope. There is no Items database or native
  repository.
- Preferences use a separate persisted Zustand store; browser and native data are not
  synced across devices.
- `crypto.randomUUID()` has a timestamp/random fallback for older WebViews.
- The SQL plugin remains registered for future native data but is not used by Items.
- External URLs are restricted to HTTP(S), matching Opener's mobile capability.
- Window size/position configuration is desktop-only; mobile WebViews use the
  device viewport. Test safe areas, keyboard resizing, touch targets and scroll.
- On a physical mobile device, `127.0.0.1` is the device itself. Configure a
  reachable dev-server host for mobile development.

## Current verification status

Verified locally on 2026-11-24 (macOS ARM64):

- Next.js static build and TypeScript checks.
- Desktop Rust compilation and macOS ARM64/universal `.app`/`.dmg` packaging;
  universal binary contains arm64 and x86_64 and launches on this host.
- Android universal debug APK built for all four ABIs; installed/launched on an
  ARM64 emulator. Home rendering and system-bar insets visually checked; Items
  create/reload/edit/delete passed against the real Android WebView using Playwright.
- iOS ARM64 simulator archive built, installed and launched on iPhone 17/iOS 27.0;
  Home rendering visually checked. Xcode architecture selection matches Rust.
- 33 browser E2E cases across Chromium, Firefox and WebKit; see
  [accessibility coverage](unit-testing.md#browser-e2e).

Not verified here:

- Windows runtime/build and WebView2 behavior.
- Linux runtime/build and WebKitGTK version.
- Intel iOS simulator artifacts, physical mobile devices, complete native CRUD/IPC
  flows, keyboard/rotation behavior and screen-reader use.
- macOS interactive automation (host Accessibility permission unavailable).
- Installed-release launch, signing, notarization, and mobile store distribution.
- Hosted workflows (local-only validation was selected).

Android packaging succeeds with upstream Tauri/AGP/Kotlin/Java deprecation warnings;
they are not suppressed. Xcode emits an ambiguous-destination warning during archive.

Platform support in manifests/docs is not proof of runtime behavior. Report the
actual target tested and the remaining blockers.

## New dependency checklist

1. Check the library's supported platforms/WebView baseline against this matrix.
2. Prefer browser APIs/plugins that support all five Tauri targets.
3. For a desktop-only API, gate it with `platforms`/Rust `cfg` and provide a web or
   mobile fallback.
4. Check Rust MSRV (currently 1.90), React/Next peer ranges and bundle-size impact.
5. Add capabilities with the narrowest permission and explicit platforms when needed.
6. Run frontend typecheck/lint and applicable Rust checks. When builds are explicitly
   requested and toolchains are available, build and exercise the real WebView/device.
7. Record unverified platforms instead of claiming universal runtime support.
