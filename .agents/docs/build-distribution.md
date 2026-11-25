# Native Builds and Outputs

Read when building testing packages, changing native scaffolding/workflows, or
configuring product identity and signing. Native commands default to testing builds;
explicit `--release` connects host signing credentials. See [native setup](native-setup.md).
Store submission and release publishing remain manual external steps.
See [platform compatibility](platform-compatibility.md)
for host requirements and runtime baselines.

## Commands and output

Builds run only through explicit commands or the manual build workflow. The commit
hook and validation CI run checks without generating web exports or native packages.

Run from the root after `npm ci`. Native build scripts default to `--debug`. Tauri
still runs the normal Next.js static export to embed the web assets; this is not a
deployment. macOS/Linux aliases use the host architecture; Windows defaults to x64.

| Target | Command | Host | Output |
| --- | --- | --- | --- |
| Web preview export | `npm run build:web` | Any | `out/` |
| macOS host architecture | `npm run build:macos` | macOS | `src-tauri/target/debug/bundle/` (.app/.dmg) |
| macOS universal | `npm run build:macos:universal` | macOS | `src-tauri/target/universal-apple-darwin/debug/bundle/` |
| Windows | `npm run build:windows` | Windows | `src-tauri/target/x86_64-pc-windows-msvc/debug/bundle/` (NSIS .exe, MSI) |
| Linux | `npm run build:linux` | Linux | `src-tauri/target/debug/bundle/` (.deb, .rpm, .AppImage) |
| Android debug APK | `npm run build:android:debug` or `build:android:apk` | Any native host | `src-tauri/gen/android/app/build/outputs/apk/` |
| iOS simulator (Apple Silicon) | `npm run build:ios:simulator` | macOS | `src-tauri/gen/apple/build/` |
| iOS simulator (Intel) | `npm run build:ios:simulator:intel` | macOS Intel | Same Apple build directory |
| iOS development device export | `npm run build:ios:device` | macOS | Same Apple build directory; requires development signing |

`desktop:build`, `android:build` and `ios:build` also use debug builds. `ios:build`
uses the development/debugging export method; `android:build` produces APKs only.
Use `npm run native -- list` for architecture-specific targets, and
`npm run native -- build <target> --release` for signed release packaging.
Android builds all four ABIs. Custom ABI/config overrides use the raw Tauri CLI.
Manual CI targets Windows/Linux x64 and ARM64 plus macOS universal.
Linux ARM needs matching system libraries/linker (prefer a native ARM host).

## Native project ownership

`src-tauri/gen/android/` and `src-tauri/gen/apple/` contain versioned native
sources, wrappers, manifests, icons and launch assets. Normal clones do not need
mobile init. Build output, SDK paths, generated plugin bridges, Xcode user state,
signing files and caches are ignored. Use Tauri CLI for the first build on a new
machine: it regenerates machine-dependent bridge files before invoking the IDE tools.

Android pins NDK `27.1.12297006`; point `NDK_HOME` to that installation. The generated
project uses Java 21, Gradle 9.6.1, AGP 9.3.1, SDK 37.0 and Build-Tools 37.0.0.
Install Android Rust targets `aarch64-linux-android`, `armv7-linux-androideabi`,
`i686-linux-android` and `x86_64-linux-android` for the default all-ABI build.

iOS requires the relevant `aarch64-apple-ios`, `aarch64-apple-ios-sim` and/or
`x86_64-apple-ios` targets. Universal macOS needs `aarch64-apple-darwin` and
`x86_64-apple-darwin`. `android:init` and `ios:init` are deliberate regeneration
tools, not normal build steps; initialization may install host dependencies.

## Identity and development signing

The starter uses `Template` / `com.example.template`. Follow
[native setup](native-setup.md) to synchronize identity and connect signing inputs.
Replace icons with `npm run tauri -- icon <source-image>` and inspect all outputs.

Testing defaults: Android debug key and `.debug` ID, macOS ad-hoc signing,
unsigned Windows/Linux packages and unsigned iOS simulator archives.
iOS device exports require development signing. Debug Android keys vary by host;
updating an installed app requires the same key or a reinstall.

## Manual GitHub testing packages

Run **Build testing packages** from `.github/workflows/builds.yml` and choose one
platform or `all`. This workflow is manual-only, separate from validation CI and
ADR-0002. Local validation receipts never suppress explicit packaging requests.
There are no automatic push/PR/tag packaging runs. Artifacts expire after seven days.

It produces static web files, debug desktop installers, development-signed Android
APKs and an unsigned iOS simulator archive. Device iOS exports are local because
they need your development identity/provisioning. Apple output is tarred before
upload to retain executable permissions and symlinks. Nothing is published to
GitHub Releases, deployed or submitted to stores.

## Verification boundary

Local web, macOS universal, Android all-ABI debug APK and iOS ARM64 simulator
archives have built successfully. Mobile emulator/simulator launch and Home rendering
were checked. See [dated verification and remaining limits](platform-compatibility.md#current-verification-status),
including upstream Android build warnings, signing and untested hosts/devices.
