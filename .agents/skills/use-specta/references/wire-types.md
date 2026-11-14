# Serde Shapes and Runtime Fidelity

Sources: [Serde support](https://specta.dev/docs/specta/core.md),
[Serde attributes](https://serde.rs/attributes.html).

Use specta_serde::Format for Serde-aware standalone export. Field renames, enum tags,
defaults, flattening and skipped fields affect wire shape. Deriving Type without the
appropriate format does not guarantee the exported shape matches Serde JSON.

## Direction matters

Frontend requests to Rust use Rust's Deserialize shape; responses from Rust use its
Serialize shape. Defaults, skip_serializing_if, rename direction and custom codecs
can make these different. Use specta_serde::PhasesFormat for directional standalone
export. Current tauri-specta uses Serde-aware phases by default and may emit separate
aliases. Import what is generated rather than assuming one User alias serves both.

Inspect tagged/untagged/adjacently tagged enums and discriminants against real serialized
fixtures. Rust enum variants do not automatically become the TypeScript union you
remember from another Serde representation. Option/null and omitted/defaulted fields
also differ: test absence versus explicit null in both directions when important.

## Custom codecs

Specta cannot infer arbitrary serialize_with/deserialize_with/with code. Describe the
wire type explicitly and verify the serializer itself. A byte vector encoded as hex
can use a String override only if its codec really emits/accepts that string. For
different directions inspect specta_serde::Phased<SerializeType, DeserializeType> with
PhasesFormat. Avoid claiming the override performs runtime conversion.

## Numbers, dates and maps

JavaScript numbers cannot exactly represent all i64/u64/i128/u128 values. Choose a
bounded safe numeric domain or an actual string/bigint-compatible serialization
protocol. TypeScript `bigint` syntax alone does not transform JSON numbers and JSON
does not natively encode bigint. Test boundary values, not only small sample IDs.

Dates/timestamps need an explicit format and timezone convention. Path/URL/UUID types
need features and actual serialized shapes verified. Maps with non-string keys can
have JSON serialization constraints not solved by a Type derive. Floating-point
non-finite values and bytes likewise need an explicit runtime contract.

## Validation and compatibility

Generated TS checks caller code at compile time; Rust must validate business rules,
authorization and invariants. Validate untrusted frontend/external/persisted data with
the chosen Zod boundary where needed. Serialization tests should cover renamed fields,
every enum variant, optional/defaulted values, custom codecs and large integers.
