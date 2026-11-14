# External Binaries and Node Sidecars

Sources: [sidecars](https://v2.tauri.app/develop/sidecar/),
[Node recipe](https://v2.tauri.app/learn/sidecar-nodejs/),
[shell](https://v2.tauri.app/plugin/shell/).

Use a sidecar only when the application deliberately needs a separate executable.
Tauri does not bundle Node/Python merely because the frontend used those build tools.
Adding a runtime server to this static starter is an architectural decision.

## Packaging contract

Declare the logical binary path in bundle.externalBin. Provide a real executable
for each target with the required `-$TARGET_TRIPLE` suffix (and `.exe` for Windows).
For example, a logical `binaries/tool` needs the target-specific file resolved from
the config directory. `rustc --print host-tuple` describes the host, not necessarily
the requested build target. Cross-compilation does not manufacture the sidecar.

Verify architecture, execute permissions, dynamic-library dependencies, code signing,
and licensing. Re-read the current Node packaging recipe before selecting packaging
tools; do not assume old Node packagers support the current runtime or every native module.

## Execution

Use the shell plugin's documented sidecar API in Rust/JS, with the logical name
and argument shape matching configuration. Grant frontend spawn/execute permission
and scoped command/argument patterns separately. A declared externalBin packages
a file but does not authorize every webview to run it.

Pass arguments as an array, not concatenated shell text. Validate inputs natively
when appropriate. `execute` waits for completion/output; `spawn` returns a running
child with streaming/lifecycle control. Handle stdout/stderr, exit status, stdin,
encoding, output bounds, timeouts, and cancellation. A PID is not proof of readiness.

## Long-running service pattern

Start once under a native owner, wait for an explicit ready signal, expose a bounded
interface, and handle failure/restart intentionally. If using a local port, consider
port conflicts, interface binding, authentication and shutdown; localhost does not
mean only this renderer can connect. Prefer structured IPC where a network service
is unnecessary. Kill only children owned by the app and define process-tree cleanup.

Verify the installed release without the developer's PATH/runtime, with a missing
binary, failed startup, invalid argument, cancellation, and normal app shutdown.
Desktop sidecar process execution is not a general mobile capability; check target
support before copying the recipe to Android/iOS.
