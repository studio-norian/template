# Tauri Commands and Builder Integration

Source: [Tauri Specta](https://specta.dev/docs/tauri-specta),
[builder API](https://docs.rs/tauri-specta/2.0.0-rc.29/tauri_specta/struct.Builder.html).

Place `#[specta::specta]` below `#[tauri::command]`. Derive Type for custom arguments,
return values and domain error types, with the Serde traits needed for IPC. Register
commands in collect_commands and use the builder's invoke_handler for the same set.
Calling commands(...) again replaces the previous list, rather than appending.

```rust
use specta_typescript::Typescript;
use tauri_specta::{collect_commands, Builder};

#[tauri::command]
#[specta::specta]
fn greet(name: String) -> String { format!("Hello, {name}!") }

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let builder = Builder::new().commands(collect_commands![greet]);
    #[cfg(debug_assertions)]
    builder.export(Typescript::default(), "../app/bindings.ts")
        .expect("failed to export bindings");
    tauri::Builder::default()
        .invoke_handler(builder.invoke_handler())
        .setup(move |app| {
            builder.mount_events(app);
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running application");
}
```

This minimal recipe assumes execution from src-tauri and an app directory at the
project root. Adapt the output path deliberately. Merge into the existing run/setup;
do not replace plugins, managed state or other initialization with this minimal shell.
Do not register the same commands in a competing generate_handler invocation.

## Generated consumer

After generation, import commands from the actual output and call `commands.greet('Ada')`.
Inspect generated parameter ordering/names for nontrivial commands rather than writing
a duplicate TS signature. Add types not referenced by commands/events with builder
typ::<MyType>() when they are genuinely part of the public API.

Tauri injection parameters such as State/AppHandle/window and lifetimes require the
integration's supported handling; don't expose native implementation handles as wire
DTOs. For async commands follow Tauri's ownership/Send and state-lock rules using the
Tauri skill. If macros reject a signature, inspect the pinned integration API/examples.

Bindings call real Tauri IPC and do not grant permissions. Verify runtime command
availability and actual capability/plugin policy. A generated function can exist
while the native app registers a different handler; compile-time TS cannot detect it.
