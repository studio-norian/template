# Migration and Dependency Updates

Sources: [migration](https://v2.tauri.app/start/migrate/),
[v1 to v2](https://v2.tauri.app/start/migrate/from-tauri-1/),
[v2 beta](https://v2.tauri.app/start/migrate/from-tauri-2-beta/),
[updating dependencies](https://v2.tauri.app/develop/updating-dependencies/).

## Procedure

1. Inventory exact core/build/CLI/API/plugin versions, Cargo features, JS imports,
   config, permissions, target platforms and persisted data formats.
2. Establish current checks and the requested target versions within Tauri major 2.
3. Read the relevant migration guide and release notes; inspect CLI migrate help.
4. Apply scoped automated/manual changes and review generated edits. Preserve user
   changes and signing identities; a migration command is not a complete semantic review.
5. Resolve dependency/plugin compatibility and update lockfiles through the package
   managers rather than hand-editing resolved versions.
6. Build/type-check/test native and frontend integration, then verify installed output
   and data/update continuity for the supported targets.

## v1 → v2 checkpoints

- Move product/version fields and migrate the old tauri config object to app.
  build.devPath/distDir become devUrl/frontendDist; review exact schema mapping.
- Replace allowlist assumptions with capabilities/permissions/scopes and audit which
  windows/webviews receive access. Asset protocol enable/scope has its v2 location.
- Many previously core features become plugins: install/register native and guest
  components, migrate imports and configure permissions, not just package names.
- `invoke` moves to `@tauri-apps/api/core`; window/webview and menu/tray models change.
- Events use current Listener/Emitter traits and target semantics; review renamed
  APIs, payload shapes and lifecycle cleanup.
- Move shared run logic into lib.rs with mobile entry annotation/crate types if
  adding mobile; retain the desktop launcher.
- Updater configuration/artifact generation moves to plugin/bundle settings. Preserve
  keys and use the documented v1-compatible artifact migration when needed.
- Review externalBin/resources, drag/drop, scope and platform-specific breaking changes.

## Beta/RC and incremental v2 updates

Read the dedicated beta guide for unstable-era API/config/permission differences.
Examples from a beta article can be wrong even though they say “Tauri 2”. JS resource
constructors, plugin permission defaults, mobile bridges and generated native project
templates can evolve independently. Inspect the installed types and version-specific
Rust docs when a live guide uses a newer helper.

Do not copy migration snippets containing historical config keys into a modern
application unchanged. New platform support, test providers and minimum Rust versions
should be checked against current sources; do not freeze outdated limitations into
the app. Verify old user settings/database snapshots and update paths after changes.
