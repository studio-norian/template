---
name: use-tauri2
description: Build, explain, debug, secure, test, migrate, and distribute Tauri v2 desktop and mobile applications. Use for Rust/frontend IPC, state, windows, capabilities, permissions, plugins, resources, sidecars, native integration, signing, packaging, and updates.
---

# Use Tauri 2

## Responsibility

Own native capabilities, packaging and IPC. Browser routes belong to use-nextjs.

**Acceptance.** Compare enabled capabilities to registered plugins and identify actual host evidence.

## Purpose and Scope

Implement or explain Tauri v2 features with explicit frontend/native contracts,
correct platform support, scoped privileges, and observable verification. The topic
references cover all official guide families and route exact APIs to their sources.
Use the matching reference rather than loading the entire website or relying on v1 APIs.

## Inputs and Prerequisites

For [device notifications](../../../docs/notifications.md), check the module flag, Cargo feature, plugin registration, permissions and `lib/platform/push.ts`. Verify Android FCM configuration, Apple APNs entitlements and Windows package identity on the applicable hosts. Linux and the Windows fallback poll only while running. Report compilation, local display and remote delivery separately.

Use `config/capabilities.json` for validation preferences. All builds remain available independently of these preferences. Confirm SQLite support from Cargo features, plugin registration, JS dependency and capabilities together.

- Inspect root project context, scripts, `src-tauri/Cargo.toml`, Cargo/npm lockfiles,
  `tauri.conf.*`, capabilities/permissions, Rust entry points, and affected frontend.
- Determine host OS, target OS/architecture, installed Tauri/CLI/plugin versions,
  Rust toolchain/MSRV, frontend output, and requested outcome. Host is not target.
- Read applicable root rules before application changes. In this project Tauri stays
  on major 2, dependencies/services require the specified user decision, and the
  Next.js interface is exported to `out/` without a bundled Next.js server.
- Consult installed JS types, CLI help, config/generated ACL schemas, and version-
  matched Rust docs for exact APIs. The live v2 site follows current releases;
  individual core, build, CLI, and plugin packages have independent version numbers.

## Reference Routing

For native UX checks follow [runtime testing](references/testing.md#native-ux-runs)
and [design review](../design-review/SKILL.md). For other topics start with [index](references/index.md); load only the topic needed.
For native/frontend work read [IPC](references/ipc.md) and
[capabilities](references/capabilities.md). For this starter also consult
[frontend integration](references/frontend.md). For a plugin follow
[plugin selection](references/plugins.md), then its family reference and exact API.
[Sources and coverage](references/sources.md) maps the official site's sections.
Load use-specta when generated contracts are being adopted or changed; Specta is
not installed in this starter. See [application state](../../state/app.md)
for consumers and ownership boundaries.

References resolve from this skill directory. Application paths and npm commands
are project-root-relative; Cargo commands use `src-tauri/` unless a manifest path is supplied.

## Workflow

1. **Inspect.** Establish the existing implementation, native registration, callers,
   permissions, target support, and reproduction. Preserve unrelated changes.
2. **Choose the boundary.** Use ordinary frontend code for UI, a focused Rust command
   for app-native logic, or an approved plugin for an existing platform integration.
   Choose command/result, event notification, or channel stream deliberately.
3. **Verify the contract.** Confirm exact imports, serde shape, errors, runtime and
   threading requirements, feature flags, platform limitations, and capability scope.
   Follow project ADR rules for qualifying architectural decisions.
4. **Implement.** Wire both sides, native/plugin initialization, and required config
   together. Validate external input in native code; handle pending/failure/cancellation
   and dispose listeners/resources. Use the least access that accomplishes the task.
5. **Verify.** Follow root verification rules. Check Rust compilation and meaningful
   native tests where appropriate and type-check for frontend changes. Run desktop
   builds only when explicitly requested and prerequisites exist. Exercise the
   actual command/plugin/window in Tauri; browser mocks alone do not prove native support.
   For packaging, install/launch the emitted artifact on the target platform when possible.
6. **Report.** State changed paths, behavior/platform coverage, checks performed,
   artifacts created, and blockers. Distinguish compilation, development startup,
   release bundling, signing, notarization, installation, and publication.

## Expected Output and Completion

Deliver the requested implementation or source-grounded explanation. A feature is
complete when its intended runtime behavior and relevant checks pass; a permission
entry or successful frontend build alone is not completion. Documentation-only
changes require resource validation, not application builds. Publishing, registering
store entries, and uploading releases are external actions governed by the request.

## Failure and Recovery

- Command absent: trace the registered invoke handler (including generated commands
  where adopted), plugin initialization, and versions.
- Permission denied: inspect matching labels/platforms, command allow rules, scopes,
  and OS permission separately. Do not replace them all with wildcards.
- Browser/prerender error: call native APIs only in a real Tauri runtime; preserve
  browser preview behavior and the static export contract.
- Platform/toolchain failure: identify missing SDK/linker/WebView/target prerequisites;
  report exact blockers rather than claiming another platform was verified.
- Distribution failure: retain diagnostic output and identify build, bundle, signing,
  notarization, or store validation stage. Never replace existing signing keys casually.
- Conflicting/old docs: inspect installed schema/types and version history, especially
  v1 allowlists, moved plugins, mobile features, and current testing providers.

## Examples

- “Save settings between launches”: inspect state/storage, select the approved
  persistence boundary, implement scoped access, and verify after restart.
- “Add a tray menu”: check desktop target and feature flags, implement menu actions,
  lifetime/exit behavior, and test the native UI.
- “Package for Windows”: inspect target tooling, installer/WebView2/signing choices,
  build and test the installer; do not infer Windows verification from macOS startup.
- “Change CSS spacing”: load this skill only if a Tauri-specific behavior is involved.
