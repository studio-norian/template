# Error Modes and Consumer Semantics

Sources: [Tauri Specta errors](https://specta.dev/docs/tauri-specta),
[ErrorHandlingMode](https://docs.rs/tauri-specta/2.0.0-rc.29/tauri_specta/enum.ErrorHandlingMode.html).

The installed rc.29 default rejects on a Rust Err. Result<T,E> generates Promise<T>;
TypeScript cannot type the promise rejection value. Earlier release-candidate examples
may assume a result object: inspect the actual builder configuration and generated file.

| Mode | Consumer contract |
| --- | --- |
| Default throwing mode | Await T; catch unknown rejection and normalize it. |
| Result | `{ status: 'ok'; data: T }` or `{ status: 'error'; error: E }`; JavaScript Error instances rethrow. |
| ResultUnknown | Same status shape but error is unknown; documented not to rethrow. |
| DataError | `{ data: T; error: null }` or `{ data: null; error: E }`; inspect exact generated/API behavior. |

Configure explicitly when consumers depend on a value result:

```rust
let builder = tauri_specta::Builder::<tauri::Wry>::new()
    .error_handling(tauri_specta::ErrorHandlingMode::Result);
```

Add the actual commands/events to that same builder. Framework/transport failures can
still differ from a serialized application Err. Don't assume every caught value has
the domain enum's shape or that generated types sanitize exception text.

In Result mode, a framework failure can be a string rather than an Error instance;
it may therefore enter the union typed as E even though it is not a valid domain
error. Narrow/validate before consuming its fields. ResultUnknown is useful when
exhaustive unknown-error handling is preferred. For DataError, consider whether a
nullable success or error type makes the null-based shape ambiguous; prefer a tagged
mode when the contract needs an unambiguous discriminant.

## Domain design

Prefer structured error codes with useful bounded details over opaque strings when
the UI needs field-specific handling or localization. Derive Type/Serialize as needed
for exported error DTOs. Keep internal traces and credentials out of user messages.
Map codes to i18next keys and RHF field errors in the application layer.

For Query, resolved Result-mode errors must be converted to thrown errors; otherwise
Query treats them as successful data and skips error/retry behavior. Conversely, UI
code choosing explicit result handling must discriminate before reading data.

Test application Err, success, malformed input and an actual unavailable/failed IPC
boundary separately. Rejection is not evidence that an operation had no side effect;
design idempotency and recovery at the native operation level when required.
