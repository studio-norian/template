# Testing Build Matrix

Read when building testing packages, changing native scaffolding/workflows, or
configuring product identity and development signing. This template currently
provides development/testing builds only, as explicitly requested by the user.
Production signing, notarization, store submission and release publishing are
outside the current build workflow. See [platform compatibility](platform-compatibility.md)
for host requirements and runtime baselines.

## Commands and output

Builds run only through explicit commands or the manual build workflow. The commit
hook and validation CI run checks without generating web exports or native packages.

Run from the root after `npm ci`. All native build scripts pass `--debug`. Tauri
still runs the normal Next.js static export to embed the web assets; this is not a
deployment. Desktop builds default to the host architecture.

| Target | Command | Host | Output |
| --- | --- | --- | --- |
| Web preview export | `npm run build:web` | Any | `out/` |
| macOS host architecture | `npm run build:macos` | macOS | `src-tauri/target/debug/bundle/` (.app/.dmg) |
| macOS universal | `npm run build:macos:universal` | macOS | `src-tauri/target/universal-apple-darwin/debug/bundle/` |
| Windows | `npm run build:windows` | Windows | `src-tauri/target/debug/bundle/` (NSIS .exe, MSI) |
| Linux | `npm run build:linux` | Linux | `src-tauri/target/debug/bundle/` (.deb, .rpm, .AppImage) |
| Android debug APK | `npm run build:android:debug` or `build:android:apk` | Any native host | `src-tauri/gen/android/app/build/outputs/apk/` |
| iOS simulator (Apple Silicon) | `npm run build:ios:simulator` | macOS | `src-tauri/gen/apple/build/` |
| iOS simulator (Intel) | `npm run build:ios:simulator:intel` | macOS Intel | Same Apple build directory |
| iOS development device export | `npm run build:ios:device` | macOS | Same Apple build directory; requires development signing |

`desktop:build`, `android:build` and `ios:build` also use debug builds. `ios:build`
uses the development/debugging export method; `android:build` produces APKs only.
Native generator defaults still contain release configurations, but no template
script or workflow invokes them. AAB/App Store production commands are not provided.

Use `-- --target <target>` on desktop scripts for an installed compatible target.
Examples: `x86_64-apple-darwin` for Intel Mac, `aarch64-pc-windows-msvc` for Windows
ARM64 (requires ARM64 MSVC tools). Android supports `-- --target aarch64` or
`x86_64`; by default all four Tauri ABIs are built. Linux ARM needs a matching
environment/toolchain. Manual CI targets Windows/Linux x64 and macOS universal.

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

The starter uses `Template` / `com.example.template`. When creating a product,
update `tauri.conf.json` and mobile identifiers/display names: Android Gradle
namespace/applicationId, MainActivity package/path and resource strings; Apple
`project.yml` bundle/product settings and generated Xcode project. Regenerate
scaffolding or use IDE refactoring and review the resulting changes. Keep the Rust
library name consistent with native bridges if renaming the crate. Replace icons
with `npm run tauri -- icon <source-image>` and inspect desktop/mobile outputs.

- Android APKs use Gradle's development signing key and the `.debug` application-ID
  suffix. Different machines may have different debug keys; reinstall the testing
  app or deliberately share a private development key to update the same installation.
- macOS explicitly uses ad-hoc signing (`signingIdentity: "-"`) for local testing.
  This is not notarized distribution and does not establish Gatekeeper trust.
- Windows testing installers are unsigned; Linux packages are unsigned.
- iOS simulator builds skip signing. Physical-device testing uses `--export-method
  debugging`, a configured Apple development team (`APPLE_DEVELOPMENT_TEAM`), a
  development certificate and provisioning for the device. Those belong to the
  developer's host/account; no App Store distribution certificate is configured.

## Manual GitHub testing packages

Run **Build testing packages** from `.github/workflows/builds.yml` and choose one
platform or `all`. This workflow is manual-only, separate from validation CI and
ADR-0001. Local validation receipts never suppress explicit packaging requests.
There are no automatic push/PR/tag packaging runs. Artifacts expire after seven days.

It produces static web files, debug desktop installers, development-signed Android
APKs and an unsigned iOS simulator archive. Device iOS exports are local because
they need your development identity/provisioning. Apple output is tarred before
upload to retain executable permissions and symlinks. Nothing is published to
GitHub Releases, deployed or submitted to stores.

## Verification boundary

Web export, macOS ARM64 packaging and project quality checks have been verified
locally. Native mobile project generation and Xcode project recognition are checked.
Android/iOS compilation, Windows/Linux builds, universal macOS, physical-device
installation and hosted workflow execution remain unverified until their host
toolchains/targets are configured. Generated projects do not prove runtime support.
