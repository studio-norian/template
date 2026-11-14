# Version Compatibility and Features

Sources: [Specta setup](https://specta.dev/docs/specta),
[Tauri Specta setup](https://specta.dev/docs/tauri-specta).

The installed tuple was checked against published crate manifests on 2026-11-13.
The website's introductory rc.27 examples lag these releases; use the pinned APIs:

| Package | Documented version | Relevant features |
| --- | --- | --- |
| specta | `=2.0.0-rc.28` | derive; function for command introspection; optional third-party integrations. |
| specta-serde | `=0.0.15` | Serde-aware format for standalone export. |
| specta-typescript | `=0.0.15` | TypeScript and JSDoc exporters. |
| tauri-specta | `=2.0.0-rc.29` | typescript; derive for Event; javascript for JS output. |
| tauri | Major 2 | Preserve this project's selected Tauri version/features. |
| serde | Compatible project version | derive for Serialize/Deserialize. |

Exact `=` pins are important for the release candidates. Exporter versions do not
share the core's version numbering. These are a consulted compatible tuple, not a
claim that no newer release exists. Read current docs and Cargo.lock before changing
them. Multiple incompatible Specta versions can produce apparently inexplicable
“Type not implemented” errors even when the type derives Type for another version.

## Installation when implementing an approved integration

Run from the Rust crate directory (normally src-tauri), only when the task calls for
installing the libraries:

```sh
cargo add specta@=2.0.0-rc.28 --features derive,function
cargo add specta-typescript@=0.0.15 specta-serde@=0.0.15
cargo add tauri-specta@=2.0.0-rc.29 --features derive,typescript
cargo add serde@=1.0.229 --features derive
```

Standalone exports using specta_serde::Format also require specta-serde. A command-only
integration need not enable tauri-specta's Event derive feature. Do not remove existing
features accidentally. Inspect `cargo tree` and resolved lockfile after integration.
These are equivalent setup commands for the current tuple, not a reason to reinstall
dependencies already present. Root manifests are the live source of version pins.

The [published tauri-specta manifest](https://docs.rs/crate/tauri-specta/2.0.0-rc.29/source/Cargo.toml)
requires specta exactly rc.28 and the 0.0.15 exporters. Do not force matching RC numbers
across crates: their release numbering differs.

Current Specta uses Types collections and a separate serialization format. Old
TypeCollection/export conventions and earlier error defaults may differ. Migrate the
whole generator/consumer boundary together rather than patching compiler errors with
mixed examples from unrelated release candidates.
