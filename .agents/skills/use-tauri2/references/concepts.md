# Core Concepts

Sources: [architecture](https://v2.tauri.app/concept/architecture/),
[process model](https://v2.tauri.app/concept/process-model/),
[IPC](https://v2.tauri.app/concept/inter-process-communication/),
[size](https://v2.tauri.app/concept/size/).

## Architecture and processes

The Rust core owns the application lifecycle and privileged OS integration.
WebView processes render HTML/CSS/JS and communicate through IPC. TAO supplies
window/event-loop infrastructure; WRY abstracts system webviews. Tauri runtime,
macros, utils, build/codegen, CLI, and bundler connect those layers.

Windows uses WebView2, macOS/iOS WKWebView, Linux WebKitGTK, and Android its system
WebView. The exact OS/WebView version affects browser features and native behavior.
The browser engine is normally supplied by the system; a Windows fixed-runtime
packaging choice is an exception with size/update tradeoffs. Do not assume Electron's
bundled Chromium/Node APIs exist.

Use the core for shared app state and native resources; keep UI state in the renderer
unless it must be shared or persisted. A renderer boundary is not protection against
insecure Rust code, and Rust's memory safety does not validate business inputs for you.

## IPC patterns

- Commands: typed serialization plus a request/result/error promise.
- Events: asynchronous notifications, potentially multiple producers/consumers;
  no request acknowledgement or per-payload authorization is implied.
- Channels: ordered streaming for progress/chunks with lower overhead than events.

See [IPC](ipc.md) for implementation and cleanup. Minimize large JSON transfers,
unbounded event traffic, and frontend knowledge of privileged internal data.

## Brownfield and Isolation

[Brownfield](https://v2.tauri.app/concept/inter-process-communication/brownfield/)
integrates an ordinary web frontend with Tauri's injected IPC machinery.
[Isolation](https://v2.tauri.app/concept/inter-process-communication/isolation/)
adds a small sandboxed application that intercepts/validates messages before core
delivery, with authenticated encryption and per-run keys.

Isolation adds an explicit message-filter boundary, build constraints and overhead.
Keep its dependencies and logic minimal and read script-inlining/module limitations
before adoption. It does not replace native validation, capabilities, or OS controls.
Changing the IPC pattern is an architectural choice; do not enable it automatically
to repair an unrelated permission error.

## Size and performance

Measure release binary, installer, extracted bundle, and cold startup separately.
Rust feature selection, dependency count, resources, symbols, LTO/codegen settings,
and sidecars affect different metrics. Do not promise a universal minimum size or
copy aggressive release profiles without measuring compile-time/debuggability costs.
Use [debugging](debugging.md) when optimizing; UI responsiveness also depends on
where computation runs, not merely the small size of the executable.
