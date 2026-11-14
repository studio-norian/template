# API and Schema Lookup Catalog

Sources: [JS API](https://v2.tauri.app/reference/javascript/api/),
[Rust crate](https://docs.rs/tauri/), [config](https://v2.tauri.app/reference/config/),
[CLI](https://v2.tauri.app/reference/cli/).

## Exact lookup workflow

1. Identify app target and installed package/crate version from locks, not just a
   manifest range or the current website's heading.
2. Inspect installed JS declarations, CLI help, local config schema, generated
   capability schema, and version-matched docs.rs pages as appropriate.
3. Confirm import/trait, feature flag, target support, arguments, serialization,
   return/error shape, sync/async semantics, resource lifetime and required permissions.
4. Implement the smallest call and verify in its actual native runtime. If sources
   conflict, report the discrepancy and use the installed contract.

## Core JavaScript namespaces

| Namespace | Purpose / local reference |
| --- | --- |
| app | App identity/version and supported app-wide operations → [configuration](configuration.md). |
| core | invoke, Channel, resources, runtime detection, convertFileSrc → [IPC](ipc.md), [resources](resources.md). |
| dpi | Logical/physical position/size types → [windows](windows.md). |
| event | listen/once/emit/targeted notifications → [IPC](ipc.md). |
| image | Native image resources and buffers → [resources](resources.md). |
| menu | Native menu items/submenus → [menus](menus-and-tray.md). |
| mocks | Test runtime substitutes → [testing](testing.md). |
| path | Base directories and path resolution → [resources](resources.md). |
| tray | Native tray resources/events → [menus/tray](menus-and-tray.md). |
| webview | Embedded browser content object → [windows](windows.md). |
| webviewWindow | Combined window/webview → [windows](windows.md). |
| window | Native window operations/events → [windows](windows.md). |

Close/dispose JS-backed native resources according to their API. Do not assume
garbage collection of a React component automatically frees every native resource.
Platform methods can reject or be unsupported even if TypeScript exposes them.

## Rust

Common contracts include Builder, App/AppHandle, Manager, Runtime, State,
WebviewWindowBuilder, window/webview types, Emitter/Listener, ipc::Channel/Response,
path resolvers and menu/tray builders. Import traits required for methods; a method
not found can be a missing trait/feature rather than a missing dependency.
Use docs.rs for the resolved version and plugin crate, not the latest page by default.

## ACL, CLI and plugin references

Capability, Permission, Scope and Core Permissions references define their schemas
and identifiers; see [capabilities](capabilities.md). The installed schema accounts
for plugins actually built into the app. Do not edit generated schema files manually.

The CLI and environment references enumerate platform/packaging commands, flags,
hook behavior and variables. Read only the relevant entry. Guest plugin APIs live
under their own reference/javascript namespaces, mapped fully in [sources](sources.md).
Some plugins are Rust-only and intentionally have no JS reference page.

The site's WebView Versions reference informs supported browser behavior; it is
not a promise that every user has the newest system WebView. Test the minimum
target environment when the feature depends on a particular Web API.
