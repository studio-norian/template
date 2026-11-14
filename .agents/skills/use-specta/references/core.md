# Core Type Modeling

Source: [Specta Core](https://specta.dev/docs/specta/core.md),
[core API](https://docs.rs/specta/2.0.0-rc.28/specta/).

Specta separates Type metadata, Types collection, serialization format and language
exporter. Derive specta::Type on public DTOs and referenced custom types. String,
Vec<T>, Option<T> and other supported standard types work when inner types implement
Type. Keep internal database handles, locks and implementation details out of DTOs.

```rust
use serde::{Deserialize, Serialize};
use specta::{Type, Types};

#[derive(Type, Serialize, Deserialize)]
struct Address { city: String }

#[derive(Type, Serialize, Deserialize)]
struct User { id: u32, address: Option<Address> }

fn contract_types() -> Types {
    Types::default().register::<User>()
}
```

Registering User recursively collects Address. Add other roots with register, or use
register_mut to extend an existing collection. Explicit roots keep the public contract
small and predictable. Optional automatic collect includes derived types globally;
use `#[specta(collect = false)]` where supported to exclude an internal type.

## Features and extension points

For uuid/chrono/time/url/serde_json and similar types, inspect the exact feature list
and supported crate versions. Enabling a Specta feature does not add the application's
own dependency or dictate its serializer settings. For generics/recursive types, use
the exporter-supported representation and inspect the generated references; don't
flatten everything manually merely to silence a missing bound.

Use an explicit wire DTO when a third-party/internal type should not be exposed.
A `#[specta(type = ...)]` override is a description, not a converter. It is valid only
when actual serialization matches the replacement type. Manual Type implementations
and datatype manipulation are advanced extension points: read the pinned API and
verify output instead of copying an older signature.

Keep exported names stable. If two modules contain identically named DTOs, choose a
supported module-aware exporter layout or deliberate rename. Do not hand-rename the
generated alias while leaving Rust unchanged. Document public contract changes at
the appropriate project level when they affect persisted/external consumers.
