# Plugin Selection and Integration

Sources: [features and recipes](https://v2.tauri.app/plugin/),
[using permissions](https://v2.tauri.app/learn/security/using-plugin-permissions/).

## Integration checklist

1. Determine whether core APIs, a focused app command, or an existing plugin fits.
2. Read the plugin guide, current platform support/caveats, MSRV, JS/Rust API and
   permission table. The rendered support icons matter: plain-text tables may list
   all five platforms while omitting the icons indicating unsupported ones.
3. Follow project dependency rules before adding a package. Inspect existing versions
   and avoid assuming the crate and npm package have identical patch versions.
4. Use the installed CLI add workflow or manually add the appropriate Rust dependency,
   JS bindings if needed, Cargo features, and native initialization.
5. Inspect CLI-generated changes: registration, config, and capability defaults may
   have been added. Narrow grants to the requested operation and caller.
6. Apply OS manifests/usage descriptions/privacy declarations and runtime permission
   handling where required. Capability access alone does not grant OS permission.
7. Test success, denial/unavailable state, cleanup and installed release behavior.

A JS import alone does not register a native plugin. A Rust dependency alone does
not initialize it. `plugins` config alone does neither. Rust-only plugins such as
single-instance/persisted-scope/localhost may not have a guest npm API at all.

## Ordering and scope

- Single-instance should initialize first, before plugins affected by duplicate starts.
- Persisted-scope must initialize after FS; asset scope persistence has an extra feature.
- Some desktop-only plugins need target-specific Cargo dependencies and cfg-gated setup.
- Plugin defaults vary: clipboard/global-shortcut defaults grant no operations,
  HTTP defaults still need allowed URLs, and Store defaults grant broad store operations.
- Raw Rust filesystem/network calls do not automatically inherit frontend plugin ACLs.

## Catalog routing

| Feature group | Plugins / reference |
| --- | --- |
| Files/data | FS, dialog, persisted-scope, store, SQL, Stronghold → [storage](plugins-storage.md). |
| Network | HTTP, upload, WebSocket, localhost → [network](plugins-network.md). |
| Desktop/system | Autostart, CLI, clipboard, global-shortcut, OS, positioner, process, shell, single-instance, window-state → [system](plugins-system.md). |
| OS integration | Deep-link, opener, notification → [links](plugins-links.md). |
| Device hardware | Barcode-scanner, biometric, geolocation, haptics, NFC → [mobile plugins](plugins-mobile.md). |
| Diagnostics | Log → [debugging](debugging.md). |
| Updating | Updater → [updater](updater.md). |

Community recipes/plugins are discoverable through the official ecosystem links;
check maintenance and source rather than treating every community package as a
core guarantee. For a missing capability see [plugin authoring](plugin-authoring.md).
