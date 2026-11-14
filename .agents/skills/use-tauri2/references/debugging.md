# Debugging, Logging, WebViews, and Performance

Sources: [debug](https://v2.tauri.app/develop/debug/),
[logging](https://v2.tauri.app/plugin/logging/),
[WebView versions](https://v2.tauri.app/reference/webview-versions/),
[size](https://v2.tauri.app/concept/size/).

## Diagnose by layer

Record OS/architecture, app/core/CLI/plugin versions, WebView version, dev/release,
reproduction and error text. Inspect frontend console/network and native logs together.
Keep diagnostic output out of committed agent resources.

| Symptom | First investigation |
| --- | --- |
| invoke unavailable | Browser/prerender versus actual Tauri runtime; public imports and initialization. |
| command not found | Handler registration/name, plugin setup and actual built binary. |
| permission denied | Matching capability label/platform, command allow rule, scope and OS grant. |
| resource missing | frontendDist/resources mapping and installed path, not current shell cwd. |
| file displays in dev only | Asset enable/scope, dot-directory matching, CSP and actual URI. |
| native compile/link failure | Correct Rust target/MSRV, SDK/system libraries and Cargo features. |
| second instance/link ignored | Plugin ordering, forwarded arguments and packaged scheme registration. |
| UI freeze | Blocking main-thread/native call, lock across await, oversized IPC or render work. |
| release-only startup failure | PATH/env, signed nested binaries, bundle contents and production config. |
| Linux blank/crashing WebView | WebKitGTK/graphics/compositor/driver versions and official graphics guide. |

## Log plugin

Configure `tauri-plugin-log` targets and levels deliberately; current defaults include
stdout and app log files. Clear default targets when replacing them, and configure
rotation/retention. Rust uses log macros with the corresponding dependency; frontend
guest bindings can write logs and attach the webview console when configured.

Avoid forwarding console output back into itself in a logging loop. Dispose attached
console listeners. Log operation IDs/errors rather than secrets, clipboard contents,
full auth headers or protected records. Verify log locations under the installed app
and avoid assuming GUI launches inherit terminal environment or stdout.

## Debuggers

Use WebView developer tools for DOM/JS/network and a Rust debugger for native breakpoints.
The site documents VS Code, JetBrains/RustRover and Neovim setups; match each launch
configuration's binary, working directory, before-dev hook and target. Do not reuse
stale sample executable paths. CrabNebula DevTools is an optional separate dependency;
follow project rules and its dev-only integration requirements before adding it.

Linux graphics workarounds are environment/version-specific. Capture evidence and
apply the smallest documented workaround; do not disable sandboxing or GPU features
globally as a generic cure. Mobile debugging uses Android/Xcode logs and real devices
when hardware features are involved.

## Performance

Measure release startup, memory, UI latency, IPC bytes/rate and artifact size separately.
Bound channels/events, avoid blocking async executors, and reduce unnecessary window/
image/listener resources. Tune Rust release profile/features only after a baseline;
stripping/LTO/codegen choices trade debugging/build time for size. System WebView
versions differ, so browser preview performance is not a native-runtime benchmark.
