# Exporters and Reproducible Generation

Sources: [getting started](https://specta.dev/docs/specta),
[languages/exporters](https://specta.dev/docs/specta/languages.md).

## Standalone TypeScript recipe

Requires the compatible specta, specta-serde, specta-typescript and serde dependencies.

```rust
use specta::{Type, Types};
use specta_typescript::Typescript;

#[derive(Type, serde::Serialize, serde::Deserialize)]
struct User { id: u32, name: String }

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let types = Types::default().register::<User>();
    Typescript::default().export_to(
        "./bindings.ts", &types, specta_serde::Format,
    )?;
    Ok(())
}
```

Run the configured binary from its documented working directory. Export writes files;
the path above is process-relative. In a project generator prefer an explicit path
rooted with CARGO_MANIFEST_DIR where appropriate, and check that directories exist.
Do not unexpectedly write into a parent workspace or overwrite handwritten source.

## Layout choice

FlatFile is the default single file with unique names. ModulePrefixedName preserves
module identity in names; Namespaces groups types in one file; Files writes modules
under a directory. Files cannot use the string-returning export method. The export
method otherwise returns a String, useful for deterministic comparison in tests.
JSDoc outputs JavaScript annotations and does not support Namespaces layout.

Other language/schema exporters have independent coverage/release status. Do not
assume the availability of a Zod exporter proves the generated validators match every
Serde edge case; inspect the exporter and call generated validation explicitly.

## Entry point and CI policy

Choose an explicit binary/example, test, or debug startup path. A debug-only startup
export is convenient but requires running the app; cargo check/build alone does not
execute startup. A release build with cfg(debug_assertions) disabled will not generate
bindings. For CI/fresh checkouts prefer a generation step independent of a GUI session.

build.rs cannot import the application crate it is about to build. A separate shared
contract crate can enable that design, but don't introduce one solely to copy a sample.
For tests/exporters ensure generation errors fail clearly instead of being ignored.

Generate before frontend checks. If generated files are tracked, CI should regenerate
and compare with the checked-in output without automatically committing it. If they
are ignored, ensure the documented build sequence always creates them. Keep formatting
deterministic and avoid a formatter fighting the generator on every run. Never hand-edit
bindings; edit Rust or exporter configuration and regenerate.
