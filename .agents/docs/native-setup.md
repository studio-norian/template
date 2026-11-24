# Native setup and signing

Read when connecting a product identity, local SDKs, signing credentials or CI to
the five supported Tauri platforms. See [build outputs](build-distribution.md) and
[runtime baselines](platform-compatibility.md). Configured targets are not proof of
successful compilation or runtime behavior on those hosts.

## First connection

1. Install Node (package.json engines), dependencies with `npm ci`, Rust and the
   host prerequisites below. Mobile scaffolds are included; do not run init routinely.
2. Copy `.env.example` to `.env.local` for public Firebase settings and private native
   paths/signing inputs. Next.js and the native runner use this single local file;
   process/CI environment takes precedence. Only `NEXT_PUBLIC_*` is bundled for clients.
   Use absolute paths, no shell expansion (`~`, `$HOME`); never commit credentials.
3. Preview identity changes with `npm run native:identity -- --name "My App"
   --identifier com.company.myapp`; add `--write` to apply. The tool changes native
   names/identifiers and moves MainActivity, preserving Rust bridge names. Review
   the diff, update frontend translation names and icons, then run `check:tauri-config`.
   Supported names are ASCII letters/numbers/spaces/hyphens; identifiers are lowercase
   reverse-domain segments. Custom scaffolding may require manual refactoring.
4. Run `npm run native -- list`, then `npm run native -- doctor <target>`.
   Doctor checks basic host/tools/targets, not full compiler, signing or provisioning.
5. Run `npm run native -- build <target>` (debug), or add `--release` when signed
   distribution is needed. No command publishes or submits to a store.

Raw `npm run tauri -- ...` does not load `.env.local` automatically. Existing development
and build aliases use the runner. For mobile live development, expose the frontend
on a reachable interface using the Tauri config override for `build.beforeDevCommand`
(`npm run dev -- --hostname 0.0.0.0`) and `build.devUrl` pointing to the host LAN IP;
pass that override to `android:dev`/`ios:dev`. Allow port 3000 through the host firewall.
Use the same reachable host and deliberate emulator bindings for Firebase emulators.

## Targets and host prerequisites

| Target names | Host and connection |
| --- | --- |
| `macos`, `macos:arm64`, `macos:x64`, `macos:universal` | macOS, Xcode tools; universal needs both Apple desktop Rust targets. Produces APP/DMG. |
| `windows`, `windows:arm64`, `windows:x86` | Windows, Visual Studio C++ desktop tools + matching MSVC architecture libraries, Windows SDK, WebView2; MSI also needs Windows VBSCRIPT. ARM64 uses NSIS only. |
| `linux`, `linux:x64`, `linux:arm64`, `linux:armv7` | Linux, WebKitGTK 4.1/OpenSSL development libraries, build-essential, libxdo, librsvg, AppIndicator, patchelf and rpm. ARM needs matching native libraries/linker. ARMv7 produces DEB/RPM; other targets include AppImage. |
| `android`, `android:aab` | Windows/macOS/Linux, Java 21, Android SDK 37 (`platforms;android-37.0`), Build-Tools 37.0.0, NDK 27.1.12297006, platform-tools; all four Rust Android targets. APK or AAB output under app/build/outputs/. |
| `ios:simulator`, `ios:simulator:intel` | macOS, full selected Xcode/iOS SDK and corresponding simulator runtime, CocoaPods; ARM64 or Intel simulator Rust target. Unsigned archive only. |
| `ios:device`, `ios:app-store` | macOS, full Xcode, ARM64 iOS Rust target, Apple account/team/certificate/provisioning. App Store target requires `--release`. |

`desktop:build` selects the current OS. Explicit target outputs normally live under
`src-tauri/target/<rust-target>/<debug|release>/bundle/`; host builds omit the triple.
iOS output is under `src-tauri/gen/apple/build/`. SDK installation/license acceptance
and device trust are host operations. The project does not provision them automatically.

## Signing connections

- Android: provide all four `ANDROID_KEYSTORE_PATH`, `ANDROID_KEYSTORE_PASSWORD`,
  `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`. Gradle signs release APK/AAB with
  that key; debug uses its development key and `.debug` ID. Keep the upload key
  stable; Google Play App Signing and store configuration remain in your account.
- macOS: `APPLE_SIGNING_IDENTITY` must identify a real installed identity for release.
  Optional Tauri certificate import uses `APPLE_CERTIFICATE` (base64 P12) and password.
  Notarization accepts Apple ID/password/team or App Store Connect API key inputs
  listed in the env template. Without these, signing alone is not notarization.
- Windows: install the certificate/private key in the host store and set
  `WINDOWS_CERTIFICATE_THUMBPRINT`, or supply `WINDOWS_SIGN_COMMAND` with `%1`.
  The runner connects SHA256 and timestamp settings. Cloud signers need their own
  installed tools/authentication. Debug installers remain unsigned.
- iOS: set `APPLE_DEVELOPMENT_TEAM`; install certificates/provisioning using Xcode.
  Device export uses `debugging`; App Store export uses `app-store-connect`.
  This does not create profiles or upload an IPA. Simulator builds skip signing.
- Linux: packages are unsigned; repository signing/distribution is external.

## Remote builds

The manual GitHub workflow produces testing artifacts only. It covers Windows x64
and ARM64, Linux x64 and ARM64, universal macOS, Android APKs and an iOS simulator.
Windows ARM64 installs the runner's ARM64 C++ components; hosted availability must be
confirmed on execution. x86 Windows, ARMv7 Linux and signed device/store builds are
available locally through the target catalog, not in the hosted matrix.

Set repository **Variables** named exactly like the public Firebase variables in
`.env.example`; the workflow passes them to every export. Firebase defaults off;
emulators are disabled for packaged CI builds. Native signing secrets stay on the
signing host or in CI Secrets for a deliberately configured signing job. No signing
secrets are required by the supplied testing workflow.

## Verification boundary

The runner/identity tests and static configuration checks can run without SDKs.
iOS builds pass the selected architecture through `TAURI_TEMPLATE_IOS_ARCH`, which
Tauri forwards to Xcode; direct IDE builds default to the host architecture.
Keep this setting in both the Xcode project and `project.yml` when regenerating.
Android's MainActivity applies system-bar/cutout/keyboard insets to its content view.
See [dated platform verification](platform-compatibility.md#current-verification-status)
for successful local packages and the remaining signing/device/host limits.
