# Setup and Project Structure

Sources: [prerequisites](https://v2.tauri.app/start/prerequisites/),
[create project](https://v2.tauri.app/start/create-project/),
[structure](https://v2.tauri.app/start/project-structure/).

## Inspect before installing

Read the app's manifests, lockfiles, scripts, Rust toolchain/MSRV, and target OS.
Tauri core, tauri-build, CLI, JS API, and plugins have independent release numbers;
matching major versions alone does not establish every compatibility constraint.
Use the installed CLI information/help and Cargo metadata as needed. Do not create
a second starter inside an existing configured application.

| Host/target | Prerequisites to verify |
| --- | --- |
| Windows desktop | Rust MSVC toolchain, Visual Studio C++ build tools/Windows SDK, WebView2; MSI tooling may require optional Windows components. |
| macOS desktop | Xcode Command Line Tools; Apple SDK/toolchain; full Xcode for iOS. |
| Linux desktop | Distribution-specific WebKitGTK 4.1, GTK/build/linker and related packages from the current guide. |
| Android | Rust targets, JDK, Android Studio/SDK/NDK and environment paths. |
| iOS | macOS with Xcode, required Rust targets, simulator/device and development team. |

Package names vary by distribution and architecture. Follow the official platform
section instead of applying Ubuntu package commands on every Linux host. This
project's current MSRV is 1.90; consult each selected plugin's requirements too.

For a requested new app, use the chosen package manager's create-tauri-app workflow
in an intended new directory. For an existing frontend use the CLI initialization
workflow and preserve existing files. Do not execute downloaded shell installers
merely because the introductory page lists them as one setup option.

## Files and lifecycle

- Frontend manifest/build files remain at app root; `src-tauri` contains native code.
- `Cargo.toml` selects Rust dependencies/features; `Cargo.lock` records resolution.
- `build.rs` invokes tauri-build and can declare app commands for permission generation.
- `src/lib.rs` contains shared app setup/run and the mobile entry annotation.
- `src/main.rs` is the desktop launcher; retain the shared library entry for mobile.
- `tauri.conf.json` configures product, build, app/webviews/security, and bundling.
- `capabilities/` attaches permissions to webviews/windows; `permissions/` defines
  custom permission rules. Generated `gen/schemas` provides local ACL/schema completion.
- `icons/` contains generated platform icons; `gen/android` and `gen/apple` host
  generated native mobile projects. Inspect authored native changes before regeneration.

## This repository

Use `npm run desktop:dev` to run the configured frontend and Tauri. It invokes
`beforeDevCommand`; do not start a duplicate frontend on the same port. Use
`npm run desktop:build` for debug packages and `npm run desktop:build -- --release` for release bundling when required and prerequisites exist.
Native startup was previously verified on macOS; that is not proof of release
packaging or other targets. Follow root verification rules for the current change.
