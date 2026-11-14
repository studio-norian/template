# Contract Verification and Migration

Sources: [official integration examples](https://github.com/specta-rs/tauri-specta/tree/main/examples),
[Specta repository](https://github.com/specta-rs/specta),
[Tauri Specta API](https://docs.rs/tauri-specta/2.0.0-rc.29/tauri_specta/).

## Verification layers

1. Inspect resolved versions/features with Cargo.lock and cargo tree; look for multiple
   incompatible Specta crates before changing derives.
2. Compile the actual Rust target and exercise the explicit generation entry point.
   cargo check does not execute a debug startup exporter.
3. Regenerate twice and compare deterministic output. Ensure generated exports/imports
   resolve from a clean build path; don't silently rely on yesterday's bindings.
4. Type-check frontend consumers and deliberately verify relevant invalid calls are
   rejected by types. Check output shape, not only file existence.
5. Test Serde fixtures for every meaningful representation edge: renamed/tagged enums,
   omitted/null/defaulted values, custom codecs and integer limits.
6. Exercise success/domain failure/IPC failure in a real Tauri runtime. Check event
   registration, targeting, cleanup and operation identity; browser tests alone cannot
   prove native availability or capability behavior.

Follow project verification rules for Rust/frontend changes and tooling. Documentation
maintenance uses check:agents. Do not claim these runtime checks passed merely because
the official documentation was reviewed.

## Diagnostics

| Problem | Investigate |
| --- | --- |
| Type not implemented | Missing derive, nested type, crate feature/version, duplicate Specta versions. |
| Wrong TS field/union | Serde format/phases, directional attributes, codec override and actual JSON. |
| Command absent | Both attributes, collect_commands, replaced command list and stale output. |
| Function exists but invoke fails | Native handler, built binary, runtime availability, permissions and argument shape. |
| Event silent | collect_events, mount_events, target scope, listener timing and name. |
| Export path missing | Process CWD, parent directory, debug-only branch and GUI not started. |
| Number corrupted | Unsafe integer wire representation; a TS override cannot repair JSON precision. |
| Error treated as data | ErrorHandlingMode and consumer's unwrapping. |

## Upgrade procedure

Read release notes/API for the exact new tuple, update core/exporter/integration
together, regenerate, review changed contracts and update consumers. Recheck defaults
for error handling, Serde phases, naming/layout and event/channel restrictions.
Do not preserve old generated code to hide a changed contract. If migration cannot
complete, retain a coherent pinned tuple and report the specific incompatibility.
