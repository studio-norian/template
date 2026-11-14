# Sources, Attribution, and Coverage

Consulted: November 13, 2026. Primary source: [Tauri v2 documentation](https://v2.tauri.app/start/).
Documentation authors: Tauri Contributors. The official site identifies its
documentation licensing as CC-BY / MIT; retain upstream attribution and consult
the source repository's notices when reusing original text/code. This skill is an
operational synthesis, not a verbatim mirror or a license declaration for this app.

## Source discovery and version policy

- [Documentation index](https://v2.tauri.app/llms.txt)
- [Guide text](https://v2.tauri.app/_llms-txt/guides.txt)
- [Reference text](https://v2.tauri.app/_llms-txt/reference.txt)
- [Abridged documentation](https://v2.tauri.app/llms-small.txt)
- [Full documentation](https://v2.tauri.app/llms-full.txt)
- [Sitemap index](https://v2.tauri.app/sitemap-index.xml)
- [Page sitemap](https://v2.tauri.app/sitemap-0.xml)
- [Documentation source repository](https://github.com/tauri-apps/tauri-docs/tree/v2)
- [Rust API](https://docs.rs/tauri/)

The live v2 documentation changes independently of installed packages. Resolve
exact signatures against installed types/schemas and version-matched Rust docs.
Read only the relevant pages; the combined text files are large. Rendered plugin
support icons can disappear in plain-text extraction, so verify actual platform
support rather than interpreting an empty table cell as support.

## Coverage method

The tables map every English sitemap entry under start, concept, security, develop,
distribute, learn, plugin, about, and reference at consultation time. Paths below
resolve against `https://v2.tauri.app/` and include their trailing slash. Each row
routes to a local operational reference; that reference plus the exact official
page supplies the implementation detail. Mapping does not mean every API member
is reproduced locally. Blog, release histories, translations and external Rust
crate pages are not sitemap guide coverage; consult them when version history or
an exact crate API is needed. Internal section pages are retained for completeness.

## Quick start

| Official paths | Local reference |
| --- | --- |
| `start/`, `start/prerequisites/`, `start/create-project/`, `start/project-structure/` | [Setup](setup.md) |
| `start/frontend/`, `start/frontend/leptos/`, `start/frontend/nextjs/`, `start/frontend/nuxt/`, `start/frontend/qwik/`, `start/frontend/sveltekit/`, `start/frontend/trunk/`, `start/frontend/vite/` | [Frontend](frontend.md) |
| `start/migrate/`, `start/migrate/from-tauri-1/`, `start/migrate/from-tauri-2-beta/` | [Migration](migration.md) |

## Core concepts and security

| Official paths | Local reference |
| --- | --- |
| `concept/`, `concept/architecture/`, `concept/process-model/`, `concept/inter-process-communication/`, `concept/inter-process-communication/brownfield/`, `concept/inter-process-communication/isolation/`, `concept/size/` | [Concepts](concepts.md) |
| `security/`, `security/ecosystem/`, `security/future/`, `security/lifecycle/` | [Security lifecycle](security-lifecycle.md) |
| `security/capabilities/`, `security/permissions/`, `security/scope/`, `security/runtime-authority/` | [Capabilities](capabilities.md) |
| `security/asset-protocol/`, `security/csp/`, `security/http-headers/` | [WebView security](webview-security.md) |

## Develop

| Official paths | Local reference |
| --- | --- |
| `develop/` | [Setup](setup.md), [mobile](mobile.md) |
| `develop/_sections/frontend-listen/`, `develop/calling-frontend/`, `develop/calling-rust/` | [IPC](ipc.md) |
| `develop/configuration-files/` | [Configuration](configuration.md) |
| `develop/state-management/` | [State](state.md) |
| `develop/icons/`, `develop/resources/` | [Resources](resources.md) |
| `develop/sidecar/` | [Sidecars](sidecars.md) |
| `develop/plugins/`, `develop/plugins/develop-mobile/` | [Plugin authoring](plugin-authoring.md) |
| `develop/updating-dependencies/` | [Migration](migration.md) |
| `develop/debug/`, `develop/debug/crabnebula-devtools/`, `develop/debug/linux-graphics/`, `develop/debug/neovim/`, `develop/debug/rustrover/`, `develop/debug/vscode/` | [Debugging](debugging.md) |
| `develop/tests/`, `develop/tests/mocking/`, `develop/tests/webdriver/`, `develop/tests/webdriver/ci/`, `develop/tests/webdriver/example/selenium/`, `develop/tests/webdriver/example/webdriverio/`, `develop/tests/webdriver/manual-setup/` | [Testing](testing.md) |

## Distribute

| Official paths | Local reference |
| --- | --- |
| `distribute/`, `distribute/crabnebula-cloud/`, `distribute/pipelines/crabnebula-cloud/`, `distribute/pipelines/github/` | [Distribution](distribution.md) |
| `distribute/app-store/` | [macOS](distribute-macos.md), [mobile](distribute-mobile.md) |
| `distribute/macos-application-bundle/`, `distribute/dmg/`, `distribute/sign/macos/` | [macOS](distribute-macos.md) |
| `distribute/windows-installer/`, `distribute/microsoft-store/`, `distribute/sign/windows/` | [Windows](distribute-windows.md) |
| `distribute/appimage/`, `distribute/aur/`, `distribute/debian/`, `distribute/flatpak/`, `distribute/rpm/`, `distribute/snapcraft/`, `distribute/sign/linux/` | [Linux](distribute-linux.md) |
| `distribute/google-play/`, `distribute/sign/android/`, `distribute/sign/ios/` | [Mobile](distribute-mobile.md) |

## Learn

| Official paths | Local reference |
| --- | --- |
| `learn/` | [Topic index](index.md) |
| `learn/mobile-file-associations/` | [Mobile](mobile.md) |
| `learn/mobile-multiwindow/` | [Windows](windows.md), [mobile](mobile.md) |
| `learn/security/capabilities-for-windows-and-platforms/`, `learn/security/using-plugin-permissions/` | [Capabilities](capabilities.md), [plugins](plugins.md) |
| `learn/security/writing-plugin-permissions/` | [Plugin authoring](plugin-authoring.md) |
| `learn/sidecar-nodejs/` | [Sidecars](sidecars.md) |
| `learn/splashscreen/`, `learn/window-customization/` | [Windows](windows.md) |
| `learn/system-tray/`, `learn/window-menu/` | [Menus and tray](menus-and-tray.md) |

## Plugins: all 30 documented integrations

| Official paths | Local reference |
| --- | --- |
| `plugin/` | [Plugin integration](plugins.md) |
| `plugin/dialog/`, `plugin/file-system/`, `plugin/persisted-scope/`, `plugin/sql/`, `plugin/store/`, `plugin/stronghold/` | [Storage](plugins-storage.md) |
| `plugin/http-client/`, `plugin/localhost/`, `plugin/upload/`, `plugin/websocket/` | [Network](plugins-network.md) |
| `plugin/autostart/`, `plugin/cli/`, `plugin/clipboard/`, `plugin/global-shortcut/`, `plugin/os-info/`, `plugin/positioner/`, `plugin/process/`, `plugin/shell/`, `plugin/single-instance/`, `plugin/window-state/` | [System](plugins-system.md) |
| `plugin/deep-linking/`, `plugin/notification/`, `plugin/opener/` | [Links](plugins-links.md) |
| `plugin/barcode-scanner/`, `plugin/biometric/`, `plugin/geolocation/`, `plugin/haptics/`, `plugin/nfc/` | [Mobile hardware](plugins-mobile.md) |
| `plugin/logging/` | [Debugging](debugging.md) |
| `plugin/updater/` | [Updater](updater.md) |

## API and schema references

| Official paths | Local reference |
| --- | --- |
| `reference/acl/capability/`, `reference/acl/core-permissions/`, `reference/acl/permission/`, `reference/acl/scope/` | [Capabilities](capabilities.md) |
| `reference/cli/`, `reference/config/`, `reference/environment-variables/` | [Configuration](configuration.md) |
| `reference/webview-versions/` | [Debugging](debugging.md) |
| `reference/javascript/api/`, `reference/javascript/api/namespaceapp/` | [API catalog](api.md) |
| `reference/javascript/api/namespacecore/`, `reference/javascript/api/namespaceevent/` | [IPC](ipc.md) |
| `reference/javascript/api/namespacedpi/`, `reference/javascript/api/namespacewebview/`, `reference/javascript/api/namespacewebviewwindow/`, `reference/javascript/api/namespacewindow/` | [Windows](windows.md) |
| `reference/javascript/api/namespaceimage/`, `reference/javascript/api/namespacepath/` | [Resources](resources.md) |
| `reference/javascript/api/namespacemenu/`, `reference/javascript/api/namespacetray/` | [Menus and tray](menus-and-tray.md) |
| `reference/javascript/api/namespacemocks/` | [Testing](testing.md) |
| `reference/javascript/dialog/`, `reference/javascript/fs/`, `reference/javascript/sql/`, `reference/javascript/store/`, `reference/javascript/stronghold/` | [Storage](plugins-storage.md) |
| `reference/javascript/http/`, `reference/javascript/upload/`, `reference/javascript/websocket/` | [Network](plugins-network.md) |
| `reference/javascript/autostart/`, `reference/javascript/cli/`, `reference/javascript/clipboard-manager/`, `reference/javascript/global-shortcut/`, `reference/javascript/os/`, `reference/javascript/positioner/`, `reference/javascript/process/`, `reference/javascript/shell/`, `reference/javascript/window-state/` | [System](plugins-system.md) |
| `reference/javascript/deep-link/`, `reference/javascript/notification/`, `reference/javascript/opener/` | [Links](plugins-links.md) |
| `reference/javascript/barcode-scanner/`, `reference/javascript/biometric/`, `reference/javascript/geolocation/`, `reference/javascript/haptics/`, `reference/javascript/nfc/` | [Mobile hardware](plugins-mobile.md) |
| `reference/javascript/log/` | [Debugging](debugging.md) |
| `reference/javascript/updater/` | [Updater](updater.md) |

## About

| Official paths | Local reference |
| --- | --- |
| `about/`, `about/book/`, `about/governance/`, `about/philosophy/`, `about/trademark/` | [About and contributing](about.md) |

## Maintaining this map

Re-fetch the sitemap, filter the nine English prefixes above, and compare its paths
with the backtick-delimited official paths in these tables. Investigate new/removed
entries rather than silently claiming current completeness. Check canonical source
URLs and local links, update affected operational guidance and consultation date,
then run the project's resource validators. Also review plugin count/support, test
providers, Rust minimums and migration notes when upgrading dependencies.
