# Capabilities, Permissions, and Scopes

Sources: [capabilities](https://v2.tauri.app/security/capabilities/),
[permissions](https://v2.tauri.app/security/permissions/),
[scopes](https://v2.tauri.app/security/scope/),
[runtime authority](https://v2.tauri.app/security/runtime-authority/).

## Model

A permission allows/denies commands and can define argument/resource scopes. A
permission set groups permissions. A capability assigns them to matching windows
or webviews and optionally targets platforms/remote origins. The runtime authority
resolves the applicable rules; the command/plugin must enforce its scope semantics.

Window labels, not visible titles, determine capability matching. Overlapping
capabilities combine access; one restrictive file does not cancel an unrelated
broad grant. Deny scopes take precedence over allow scopes. A command allow rule
and its resource scope are separate requirements.

## Implementation procedure

1. Identify the exact command/plugin API, calling window/webview label, platform,
   and resource path/URL/argument needing access.
2. Inspect all matching capabilities and explicit app.security.capabilities selection.
   By default files in capabilities are enabled; an explicit list selects which apply.
3. Read the installed generated schema and plugin permission table. Do not guess
   identifiers from JS method names or assume `<plugin>:default` means everything.
4. Grant only the required commands and scope in the intended capability. Use
   platform lists for platform-specific APIs; identifiers include `macOS` and `iOS`
   with the documented casing.
5. Validate by building, then exercise permitted and out-of-scope calls in the real
   calling webview. Test another window if access is intended to differ.

```json
{
  "$schema": "../gen/schemas/desktop-schema.json",
  "identifier": "main-title",
  "windows": ["main"],
  "permissions": ["core:window:allow-set-title"]
}
```

This illustrates a narrow capability, not a replacement for the app's other required
permissions. Creating powerful windows/webviews can itself cross label-based boundaries;
grant creation only to the callers that need it.

## App commands and custom permissions

Registered app commands are callable by all app windows/webviews by default unless
the app command permission mechanism is configured. Declaring a command in
`tauri_build::AppManifest::commands` enables generated permissions for that command;
configure the build script and capability intentionally. Do not assume a plugin ACL
automatically restricts arbitrary Rust commands added with generate_handler.

Application permission definitions live in `src-tauri/permissions/*.toml`. They can
declare commands.allow/deny, permission sets, and scope.allow/deny. Plugin permission
identifiers use the plugin prefix; application ones do not need that namespace.
Use the generated schema/current parser for identifier syntax and limits: some
older prose on the site conflicts with newer naming guidance.

For custom scoped commands define a serializable scope type and enforce it natively.
A declared scope has no effect if the command ignores it. Handle canonicalization,
URL redirects, traversal/symlink behavior, and argument validation relevant to the
resource rather than relying on a frontend-only check.

## Remote access

Local bundled code is the normal privileged frontend. Granting remote.urls exposes
selected IPC to matching remote content; review exact origin patterns and iframe
behavior. Linux/Android cannot always distinguish embedded iframe requests from the
containing window. Browser CSP, Tauri ACL, and operating-system permission prompts
are separate controls; diagnose which layer rejected the requested action.
