# Resources, Paths, Icons, and Images

Sources: [resources](https://v2.tauri.app/develop/resources/),
[icons](https://v2.tauri.app/develop/icons/),
[asset scope](https://v2.tauri.app/security/asset-protocol/).

## Bundle files deliberately

Frontend assets are part of frontendDist. Extra packaged files belong to
bundle.resources; executables belong to bundle.externalBin. Resource configuration
can list paths or map source to destination for controlled layout. Relative inputs
are resolved from the config context; do not assume the runtime working directory.

- A directory entry copies its tree; `dir/*` is non-recursive file matching.
- Use `dir/**/*` for recursive files; bare `dir/**` can match directories rather
  than copy the intended files and can cause a build error.
- Inspect path remapping, including parent-directory components, before resolving
  the packaged path. Development layout may differ from installed bundle layout.
- Resources are effectively read-only on many targets. Copy mutable seed data to
  an app-data directory before editing, with explicit first-run/migration behavior.

Resolve files with Rust PathResolver/Manager and BaseDirectory::Resource or the JS
path API's resource resolver. Use appData/appConfig/cache/log paths according to
their purpose rather than writing next to the executable. Mobile assets may not
be ordinary filesystem paths (notably Android packaged resources); follow the
documented plugin/native API instead of feeding every returned URI into std::fs.

Reading a packaged resource from frontend code still requires the corresponding
FS command/scope. Displaying a disk file requires appropriate asset protocol scope
and CSP, not just FS permission. See [WebView security](webview-security.md).

## Icons and native images

Use the configured CLI icon generator with a suitable square source image and an
intended output directory. Inspect existing user artwork before replacement. Verify
bundle.icon references, Windows ICO, macOS ICNS, desktop PNG variants, and mobile
generated assets as appropriate. A tray icon has different needs from an app icon.

The v2 image API can create native image resources; check formats, dimensions,
pixel buffers and ownership. Do not pass a browser image element where a native
Image/resource ID is required. Close/dispose temporary native resources when their
lifetime ends rather than accumulating them during rerenders.

## Verify

Inspect emitted bundle contents, resolve/read resources from an installed launch,
test filenames with spaces/non-ASCII characters, missing-file behavior, and first-run
copy logic. Rebuilding an icon cache and rebuilding an app are not the same operation;
do not delete user caches as an automatic fix for stale shell artwork.
