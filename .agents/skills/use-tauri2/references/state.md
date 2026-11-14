# Managed State, Concurrency, and Lifecycle

Source: [state management](https://v2.tauri.app/develop/state-management/).

Register shared state with Builder::manage or Manager::manage and retrieve exactly
the same type through `State<'_, T>` or Manager APIs. Newtype distinctions matter;
registering `Mutex<State>` and requesting `State` is not equivalent. Missing or
mismatched managed state can fail at runtime even when the command compiles.

## Ownership and mutation

Use immutable shared data where possible. Mutable shared state needs interior
mutability (for example Mutex/RwLock) with a deliberate contention model. Tauri
already manages shared ownership; do not add Arc mechanically unless another owner
outside that managed lifetime needs it.

- Keep standard mutex critical sections short and synchronous; copy needed values
  before await. Never hold a blocking guard across await in a command task.
- Use an async mutex only when the workflow needs its semantics, not simply because
  the enclosing function is async. Separate database/IO latency from shared locks.
- Handle poisoning/lock failures according to app policy instead of unconditionally
  calling unwrap on recoverable user-driven paths.
- Use a task/message queue for serialized long-running work when appropriate.
- Persist durable data explicitly; managed Rust state and frontend state disappear
  on process exit. See [storage](plugins-storage.md) for approved persistence options.

## Lifecycle

Initialize plugins and core services in builder/setup stages, with prerequisite
ordering respected. Use AppHandle for work that outlives a temporary setup borrow.
Native menu/window/tray operations may need the main thread; use documented dispatch
methods rather than moving platform UI calls onto arbitrary workers.

Startup tasks should expose readiness/error state to the UI. For splashscreens,
complete initialization and frontend readiness before showing the main window;
provide an error path instead of waiting forever. Do not block the UI event loop
on a database migration or CPU-bound task.

Closing a window and exiting the process are different. Decide hide-to-tray,
last-window close, explicit quit, and restart behavior. Flush required persistence,
stop background workers, close sockets/sidecars, and release native resources.
Avoid preventing every exit event accidentally. Mobile background/resume is not
equivalent to reliable desktop process shutdown; persist at meaningful checkpoints.

## Verify

Exercise concurrent calls, repeated initialization, multiple windows, cancellation,
and restart for the affected feature. Unit-test pure state transitions separately
from IPC; test actual command registration/type extraction in the Tauri runtime.
