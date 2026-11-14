# Commands, Events, and Channels

Sources: [calling Rust](https://v2.tauri.app/develop/calling-rust/),
[calling frontend](https://v2.tauri.app/develop/calling-frontend/).

## Command implementation

**Project path:** add specta::specta metadata, collect commands with tauri-specta and
use its builder.invoke_handler(), then call generated functions. Read use-specta for
the exact installed tuple and error mode. The plain Tauri example below explains the
underlying transport; it does not supersede generated contracts or authorize duplicate
handwritten TypeScript signatures. Plugin APIs may still use their official JS wrappers.

Define `#[tauri::command]` functions, register them together with
`Builder::invoke_handler(tauri::generate_handler![...])`, then invoke the registered
name from `@tauri-apps/api/core`. A later invoke_handler call replaces earlier
registration; keep the complete handler list. Commands in separate Rust modules
need appropriate visibility, but module paths do not become JS command namespaces.

```rust
#[tauri::command]
fn greet(display_name: String) -> Result<String, String> {
    let name = display_name.trim();
    if name.is_empty() {
        return Err("Name is required".into());
    }
    Ok(format!("Hello, {name}"))
}
```

```ts
import { invoke } from '@tauri-apps/api/core'
const message = await invoke<string>('greet', { displayName: 'Ada' })
```

Run JS only in the Tauri runtime. Argument keys default to camelCase for Rust
snake_case parameters; `rename_all` can change the command contract. Struct field
serialization follows serde attributes separately. Inputs need Deserialize; outputs
and errors need Serialize. A TypeScript generic describes a result but does not
validate native data at runtime. `Result::Err` rejects the promise: catch and render
appropriate failure state rather than assuming every error is a JS Error instance.

Validate user paths, identifiers, lengths, and domain rules in native code. App-defined
commands are allowed by default when simply registered; use the AppManifest/permission
mechanism described in [capabilities](capabilities.md) when restricting them by caller.

## Execution and data size

Async commands run on the async runtime; making a function async does not make a
blocking filesystem/CPU operation nonblocking. Use suitable async APIs or blocking
workers, return results rather than panicking, and observe cancellation requirements.
Borrowed argument/state signatures can have macro/lifetime constraints; prefer owned
inputs and consult the installed command guide for State/Result patterns.

Use injected AppHandle, WebviewWindow, and State parameters for native context rather
than trusting a caller-supplied window label. For large bytes consider ipc::Response
or channels instead of enormous JSON arrays. Verify decoding and memory bounds.

## Events

Rust `Emitter`/`Listener` traits and frontend `@tauri-apps/api/event` support named
notifications. `emit` broadcasts; `emit_to`/targeted frontend APIs select recipients.
Scope payloads deliberately: broadcasts reach all listeners, not just the initiating UI.
Core event API permissions gate operations, but custom event names/payloads are not
fine-grained command authorization. Do not use an event as an unvalidated privileged RPC.

`listen` resolves to an unlisten callback. Register before triggering work that emits
critical events; clean up even if registration resolves after a React effect unmounts.
Use `once` for one-shot handlers where appropriate. Events do not replay missed state;
provide a state snapshot/readiness handshake for new windows or restarted listeners.

## Channels and evaluation

Create a JS `Channel<T>`, attach onmessage, and pass it to a command whose Rust
parameter is `tauri::ipc::Channel<T>`. Use tagged payloads for progress/data/completion.
Handle a receiver closing, bound producer buffers, and define cancellation explicitly.
Channels are the preferred streaming mechanism; they do not make unlimited production free.

Webview JavaScript evaluation is an advanced tool, not the default data transport.
Prefer structured IPC; never interpolate untrusted strings into executable source.
