# Tauri v2 Reference Index

Read only the relevant reference, then exact installed/upstream API details. Examples
illustrate patterns; package additions and architectural choices follow root rules.

| Reference | Read when |
| --- | --- |
| [Setup and structure](setup.md) | Prerequisites, creation, toolchains, entry points. |
| [Frontend integration](frontend.md) | Next.js/static assets and other frontend frameworks. |
| [Core concepts](concepts.md) | Architecture, processes, IPC, Brownfield/Isolation, app size. |
| [Configuration and CLI](configuration.md) | Config layers, schemas, features, environment, build commands. |
| [IPC](ipc.md) | Commands, serde, events, channels, Rust/frontend communication. |
| [State and lifecycle](state.md) | Managed state, concurrency, async work, startup/shutdown. |
| [Capabilities and permissions](capabilities.md) | ACL, scopes, window/webview/platform targeting, custom permissions. |
| [WebView security](webview-security.md) | CSP, asset protocol, headers, remote content, runtime authority. |
| [Security lifecycle](security-lifecycle.md) | Threat models, ecosystem/audits, dependency and release trust. |
| [Windows and webviews](windows.md) | Creation, layout, DPI, customization, splashscreens, mobile windows. |
| [Menus and tray](menus-and-tray.md) | Native menu/tray items, handlers, lifetime, platform differences. |
| [Resources and icons](resources.md) | Bundled files, path resolution, images, asset loading. |
| [Sidecars](sidecars.md) | External binaries, Node sidecar, argument scopes, process lifecycle. |
| [Mobile development](mobile.md) | Android/iOS setup, permissions, lifecycle, links and file associations. |
| [Plugin integration](plugins.md) | Selection, installation, initialization, permissions, support checks. |
| [Files and storage plugins](plugins-storage.md) | FS, dialog, persisted scope, store, SQL, Stronghold. |
| [Network plugins](plugins-network.md) | HTTP, upload/download, WebSocket, localhost. |
| [Desktop/system plugins](plugins-system.md) | Autostart, CLI, clipboard, shortcuts, OS, positioner, process, shell, single instance, window state. |
| [Links and notifications](plugins-links.md) | Deep links, opener, notification lifecycle. |
| [Mobile hardware plugins](plugins-mobile.md) | Barcode, biometric, geolocation, haptics, NFC. |
| [Updater](updater.md) | Signed update artifacts, endpoints, install/relaunch, key continuity. |
| [Plugin authoring](plugin-authoring.md) | Rust/JS plugin APIs, lifecycle hooks, scopes, Kotlin/Swift bridges. |
| [Testing](testing.md) | Rust tests, API mocks, WebDriver, WebdriverIO/Selenium, CI. |
| [Debugging and performance](debugging.md) | Logs, native/frontend debuggers, graphics, WebView versions, size. |
| [Distribution workflow](distribution.md) | Build/bundle/sign/install pipeline, CI, GitHub/CrabNebula. |
| [macOS distribution](distribute-macos.md) | App bundles, DMG, signing/notarization, App Store. |
| [Windows distribution](distribute-windows.md) | MSI/NSIS, WebView2, signing, Microsoft Store. |
| [Linux distribution](distribute-linux.md) | AppImage, Debian/RPM, AUR, Flatpak, Snap, signing. |
| [Mobile distribution](distribute-mobile.md) | Android keystore/Play, iOS signing/provisioning/App Store. |
| [Migration](migration.md) | Tauri v1/beta → v2 and dependency updates. |
| [API catalog](api.md) | JS namespaces, Rust API, schemas, exact lookup procedure. |
| [About and contributing](about.md) | Philosophy, governance, book, trademarks, contribution context. |
| [Sources and coverage](sources.md) | Full English guide/reference sitemap mapping and attribution. |
