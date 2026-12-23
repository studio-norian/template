# Native State

Read when changing Tauri configuration, native plugins, platform support, builds
or signing.

## Current

- Local desktop, iOS and Android development scripts pass the same available
  port to the Tauri dev URL and the Next.js command via a temporary CLI override.
- Tauri 2 and a Rust shell embed the static Next.js export.
- All profiles ship the Tauri CLI and every host project. The web validation profile omits Rust checks. Native builds always require the appropriate toolchains. Product commands belong in `src-tauri/src/product.rs`.
- Targets: macOS (host/universal), Windows x64/ARM64, Linux x64/ARM64/ARMv7,
  Android APK/AAB and iOS simulator/device.
- Minimums: Windows 10 1809+ with WebView2 Edge 111+, macOS 13.3+, iOS 16.4+,
  Android 8/API 26 and Linux WebKitGTK 4.1/2.40+.
- Push delivery and OS alerts are opt-in through the notifications Cargo feature. See [notification setup](../../docs/notifications.md) for host prerequisites and verification limits.
- Log and Opener are enabled. Generating with `--sqlite` enables the optional Cargo feature, JavaScript plugin and load/select/execute permissions. Items remains localStorage-backed.
- `config/app.json` identity is checked against npm, Cargo and the native projects. `native:identity` updates the name and identifier together.
- Android builds target Java and Kotlin bytecode 17 with JDK 21. The Tauri libraries use the same target through the Android project configuration. Gradle uses a fresh process per build to avoid stale SDK paths and retains the configuration cache. If an old entry points to a removed SDK, regenerate the Android configuration cache.
- Android and Apple native projects are versioned; init is only for deliberate
  regeneration.
- Builds are debug by default; `--release` uses host signing inputs. No store
  submission or publishing is automated.
- The manual GitHub workflow builds testing artifacts for selected platforms.

## Current verification status

Verified 2026-11-24 on macOS ARM64:

- Web export, macOS universal app/DMG, Android all-ABI APK on an emulator with
  Items CRUD, and iOS ARM64 simulator launch.
- Four critical journeys across Chromium, Firefox and WebKit (12 browser runs).

The 2026-12-21 [template release build](https://github.com/studio-norian/template/actions/runs/50854664643) produced web, Android, iOS simulator, macOS universal, Windows and Linux test artifacts for v0.3.0-template.

On 2026-12-21, the optional notifications module built without provider credentials for web, Android, iOS Simulator and macOS universal. Chromium displayed a local notification. The [v0.4.0-template CI run](https://github.com/studio-norian/template/actions/runs/50901952970) validated and tagged the release without running the package matrix.

## Limits

- Remote delivery with production credentials and Windows/Linux notification behavior remain unverified.

- Windows/Linux runtimes, physical devices, Intel iOS simulator, signing,
  notarization and store distribution remain unverified.
- Native CRUD/IPC, keyboard/rotation and screen-reader coverage are limited.
- Android builds emit upstream deprecation warnings; Xcode emits an
  ambiguous-destination warning.

## Verify

- Commands: [project commands](../commands.md). Offline checks:
  `npm run check:tauri-config` and `npm run test:native`.
