# Authoring Rust, JavaScript, and Mobile Plugins

Sources: [plugin development](https://v2.tauri.app/develop/plugins/),
[mobile plugin development](https://v2.tauri.app/develop/plugins/develop-mobile/),
[writing permissions](https://v2.tauri.app/learn/security/writing-plugin-permissions/).

## Decide whether a plugin is needed

Use an app command for application-specific logic unless reuse/lifecycle/native
integration warrants a plugin. Plugins consist of a Rust crate plus optional JS
guest package and mobile Kotlin/Swift components. They can participate in setup,
webview/app lifecycle, commands and events. New reusable plugin projects belong in
an explicitly intended directory; do not scaffold outside the authorized project.

## Structure and contracts

Use the installed `plugin new` command with selected mobile/API flags. Check help
for adding Android/iOS to an existing plugin: site examples may disagree on `add`
versus `init` subcommands across versions. Do not infer current spelling from memory.

Conventional structure: src/lib.rs, commands/models/error modules, desktop/mobile
implementations, permissions, build.rs, guest-js, native Android and Swift package.
Use valid plugin/permission identifiers according to the current parser and generated
schema. Crate `tauri-plugin-name`, configuration name, JS package, and command prefix
must agree; Rust identifiers use underscores where Cargo package names use hyphens.

Expose a focused API with serializable arguments/results/errors. JS invokes plugin
commands using the documented `plugin:name|command` form. Provide typed bindings and
dispose resources/listeners. Preserve `Runtime` generics where required for reuse
and testing rather than hard-coding an implementation unnecessarily.

## Native plugin implementation

Use plugin Builder configuration parsing and lifecycle hooks with documented lifetimes.
Manage reusable native state and provide a Rust extension trait if appropriate.
Register commands and declare them in the plugin build helper so permissions can
be generated. Define meaningful default/optional permission sets rather than granting
all operations simply because they exist.

For scoped commands define the scope schema, expose configuration, obtain the resolved
scope and enforce allow/deny in the command. Keep schema and implementation in sync;
test denied cases as well as normal calls. Declare supported platforms/limitations
truthfully in current plugin metadata if distributing the plugin.

## Android and iOS bridge

Android plugins extend the documented Plugin class with TauriPlugin/Command annotations;
iOS plugins use the Tauri Swift Plugin/Invoke model and Objective-C-exposed entrypoints.
Parse typed arguments, resolve or reject exactly once, and return structured errors.
Use the generated Rust mobile bridge/registration instead of inventing JS-native globals.

Respect native thread rules: Android commands can be scheduled on the main thread;
move blocking IO/computation appropriately while dispatching UI operations correctly.
Handle activity results, permissions and lifecycle/new-intent events. Manage coroutine/
task cancellation when the native owner disappears. Add dependencies through the
native project's supported Gradle/Swift package configuration.

Test Rust/shared logic, guest serialization, real mobile roundtrips, permission denial,
and resource cleanup. A desktop-only test does not establish native Swift/Kotlin support.
