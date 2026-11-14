# WebView Security, CSP, Assets, and Headers

Sources: [CSP](https://v2.tauri.app/security/csp/),
[asset protocol](https://v2.tauri.app/security/asset-protocol/),
[HTTP headers](https://v2.tauri.app/security/http-headers/).

## CSP

Tauri's CSP protection is enabled only when configured. Inspect the actual config:
this starter currently has `csp: null`; do not report it as enforcing a CSP. When
implementing a requested policy, inventory scripts/styles/images/fonts/connections,
IPC endpoints, WASM, dev-server requirements, and emitted production assets.

Tauri adds documented hashes/nonces to bundled assets. Configure application-specific
sources rather than copying a demo's hosts. Keep development and production needs
distinct; avoid broad unsafe/every-origin allowances merely to dismiss a console
error. Native HTTP permissions do not configure browser fetch CSP or CORS.

Remote scripts/content run in the renderer's trust context. Prefer bundled assets;
when remote content is part of the requested design, constrain its privileges and
navigation separately. `dangerouslyDisableAssetCspModification` and similar controls
have specific consequences; read the exact schema before changing them.

## Asset protocol

`convertFileSrc` creates a WebView-loadable URL for a local file; it does not itself
grant disk access. Verify Cargo feature requirements, app.security.assetProtocol
enable/scope, and relevant CSP image/media sources. FS plugin scope and asset protocol
scope are distinct even if the user selected the same path.

- Match resolved paths with explicit app base-directory variables or suitable absolute
  patterns. A relative-looking wildcard may not match an absolute path.
- Use narrow allow patterns; deny overrides allow.
- On Unix, requireLiteralLeadingDot normally prevents wildcard matching of hidden
  components. Name the needed dot-directory explicitly instead of enabling all hidden files.
- Object-form scope supports allow/deny/requireLiteralLeadingDot; array form lists allows.
- Dynamic picker scopes may need persisted-scope plus its protocol-asset feature
  to survive restart; register FS before persisted-scope.

Use asset serving only for files meant to be rendered. Bundled resources, readable
filesystem files, and writable application data have different lifetimes and permissions.

## Headers and protocol boundaries

Configured Tauri response headers apply to supported asset responses, not every IPC
message or error response. Only documented header names/value formats are supported;
CSP is configured separately. COOP/COEP for SharedArrayBuffer must work with the actual
WebView and all embedded resources. A custom header is not authentication.

Inspect scheme/origin behavior on each OS and in dev versus release. Avoid enabling
a localhost HTTP server just to bypass one protocol issue; see the localhost plugin's
tradeoffs and project architecture rules. Verify the installed artifact, since a
browser dev server can mask asset-protocol and production CSP failures.
