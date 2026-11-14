# Networking Plugins

Use [plugin integration](plugins.md) and exact APIs before installation. Browser
transport, native transport and local asset serving are different capabilities.

## HTTP Client

[Guide](https://v2.tauri.app/plugin/http-client/) · package/plugin `http`.
The JS fetch-like API calls Rust HTTP infrastructure. Configure allowed URL scopes
as well as fetch permissions; default permission alone does not allow any origin.
Read request/response streaming, cancellation, redirects, cookie/header behavior,
timeouts and TLS support for the installed version instead of assuming full browser parity.

Check response status before decoding. Bound response size where necessary and
cancel obsolete work. The unsafe-headers Cargo feature changes forbidden-header
handling and is not a routine CORS fix. Rust reqwest calls do not automatically
inherit the frontend's plugin scope. Do not disable certificate verification to hide
a network configuration failure.

## Upload and Download

[Guide](https://v2.tauri.app/plugin/upload/) · package/plugin `upload`.
Transfers files between disk and HTTP endpoints without moving entire files through
frontend JSON. Current upload sends a raw body, not multipart form-data; choose the
method/headers matching the server. Read exact signature before passing extra arguments.

Use absolute resolved paths: working directories differ between dev and installed apps.
Download parents must exist, existing destinations can be overwritten, and failures
may leave partial files. Use a staging destination/rename if the feature needs atomic
replacement. Validate endpoint and file selection within the actual plugin/app boundary.
Do not assume HTTP or FS plugin scopes automatically constrain a different plugin.

Progress distinguishes bytes in the latest chunk, accumulated progress, and total;
total may be zero/unknown without Content-Length. Show indeterminate progress when
appropriate. Test interrupted/failed transfers and partial-file recovery.

## WebSocket

[Guide](https://v2.tauri.app/plugin/websocket/).
Create native client connections with documented options, register message handlers,
distinguish text/binary/control/close messages, and disconnect/release handlers on
teardown. A browser WebSocket and the native plugin have different configuration paths.

Implement bounded queues, heartbeat/reconnect/backoff only as the protocol requires.
Reconnection is not exactly-once delivery: reconcile subscriptions and duplicate
messages. Keep authentication current and do not put reusable secrets in logged URLs.
Test server closure, network loss, account switch and app background/resume.

## Localhost

[Guide](https://v2.tauri.app/plugin/localhost/) · Rust plugin.
Serves bundled app assets over a localhost server instead of the default custom
protocol. This changes the app's origin, port/lifecycle and exposure to other local
processes. It is not an embedded Next.js SSR implementation. Use only for a concrete
requested compatibility requirement and follow architecture rules before adoption.
Verify binding, port conflicts, navigation/ACL/CSP and installed startup; retain the
default custom protocol when it already serves the requested application correctly.
