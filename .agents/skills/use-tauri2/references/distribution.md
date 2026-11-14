# Distribution Workflow and CI

Sources: [distribute](https://v2.tauri.app/distribute/),
[GitHub pipeline](https://v2.tauri.app/distribute/pipelines/github/),
[CrabNebula pipeline](https://v2.tauri.app/distribute/pipelines/crabnebula-cloud/),
[CrabNebula distribution](https://v2.tauri.app/distribute/crabnebula-cloud/).

## Release preparation

1. Confirm target OS/architecture, installer/store channel and requested output.
2. Inspect productName, identifier, version, icons, bundle metadata, resources,
   sidecars and platform config. Keep installed identity/update continuity intact.
3. Use locked frontend/Rust dependencies and required SDK/toolchains on the target
   build host. Platform SDK constraints are not removed by a Cargo target flag.
4. Run required checks, produce the production frontend, then compile/bundle.
5. Apply the target signing/notarization/store-export process and verify results.
6. Install/launch the emitted artifact and test target-specific behavior.
7. Publish only when requested, preserving generated signatures and update metadata.

Tauri build normally bundles configured targets; supported no-bundle/build then
bundle workflows separate stages when needed. Use installed CLI help for exact flags.
Output commonly lives under src-tauri/target/release/bundle, but explicit targets,
profiles and CARGO_TARGET_DIR change it. Report observed paths, not guessed filenames.

Config version is the recommended application source; Cargo package version is a
fallback when config version is absent. Store/installer version formats and monotonic
build numbers have platform-specific constraints. Coordinate duplicates in manifests
according to project policy rather than changing every version field indiscriminately.

## CI

Use an OS/architecture matrix matching supported artifacts. Install system dependencies,
the locked Node/Rust toolchain, and target SDKs. Cache dependencies by target/toolchain/
lockfile without caching signing secrets. Include sidecars for every target. Do not
assume Linux x86_64 output also works on ARM or older glibc systems.

The official tauri-action can build/upload release artifacts and updater JSON, but
configure repository permissions, release/tag semantics and platform inputs explicitly.
An example workflow that creates a release is not authorization to publish one.
CrabNebula Cloud is an optional distribution/update service; adopting it requires an
actual service decision and its configured credentials/application identifiers.

Separate CI jobs/stages for checks, bundle generation and publication when the
existing release process calls for it. Verify generated metadata references complete
artifacts before publishing; a partially uploaded update manifest can break clients.

## Acceptance evidence

Record target, version, artifact type/path, signing state and actual installation tests.
Test first launch, upgrade over a prior version, persistent data, native resources,
uninstall behavior and the relevant associations/notifications/updates. Do not claim
notarization or store acceptance from a successful compiler result.

Read the platform reference: [macOS](distribute-macos.md),
[Windows](distribute-windows.md), [Linux](distribute-linux.md),
[mobile](distribute-mobile.md), and [updater](updater.md).
