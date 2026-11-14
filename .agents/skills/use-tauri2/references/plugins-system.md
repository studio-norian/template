# Desktop and System Plugins

Follow [plugin integration](plugins.md) and each platform-support table. Desktop
integration APIs must not be assumed to work on mobile merely because a crate builds.

## Autostart

[Guide](https://v2.tauri.app/plugin/autostart/).
Read current enabled state, then enable/disable according to the user's app setting.
Choose the supported macOS launcher and startup arguments deliberately. Test installed
paths, login startup, disabling, and stale entries after a moved/uninstalled app.
Initialization alone should not silently enable an unrelated startup preference.

## CLI

[Guide](https://v2.tauri.app/plugin/cli/).
Defines the application's argument parser (not the Tauri development CLI). Configure
args/subcommands, read matches, validate input and coordinate single-instance forwarding.
Windows GUI release apps may not write to the parent console without extra setup;
verify help/error behavior on the actual packaged binary.

## Clipboard

[Guide](https://v2.tauri.app/plugin/clipboard/) · `clipboard-manager`.
Enable read/write/clear operations individually; default permissions grant no features.
Treat clipboard data as untrusted and do not read it on every render. Image/HTML
support differs from text-only mobile behavior. Verify native image formats and
resource cleanup; do not overwrite the clipboard during a read-only user action.

## Global Shortcut

[Guide](https://v2.tauri.app/plugin/global-shortcut/).
Register selected accelerators, handle conflicts, differentiate pressed/released
events, and unregister on reconfiguration/shutdown. Defaults grant no commands.
Avoid duplicate registration from React remounts; verify behavior when another app
has focus and when the OS/compositor reserves a shortcut.

## OS Information

[Guide](https://v2.tauri.app/plugin/os-info/) · `os`.
Use documented platform/arch/version/locale APIs and their actual sync/async types.
Platform values differ in casing from capability target names; do not compare them
blindly. Defaults exclude hostname. Host build information and target runtime facts
are different; feature-detect APIs where OS version alone cannot establish support.

## Positioner

[Guide](https://v2.tauri.app/plugin/positioner/).
Position windows at named locations or relative to tray geometry. Wire tray event
state as required; honor monitor work area, scale factor and constrained positioning.
Rust extension-only usage can differ from guest API registration. Test monitor changes,
taskbar/dock placement, and missing tray coordinates.

## Process

[Guide](https://v2.tauri.app/plugin/process/).
Controls the current application (exit/restart); it does not spawn child processes.
Coordinate pending saves, close-to-tray rules and background jobs before termination.
Read platform-specific restart behavior, especially during updates, and verify that
relaunch opens the installed binary rather than a development executable.

## Shell

[Guide](https://v2.tauri.app/plugin/shell/).
Spawn/execute scoped child commands with argument arrays, stream/limit output,
handle stdin and exit status, and clean up owned children. Command allow permissions
are distinct from executable/argument scope. Use Opener for external URLs/files;
mobile shell support is not unrestricted process execution. See [sidecars](sidecars.md).

## Single Instance

[Guide](https://v2.tauri.app/plugin/single-instance/) · Rust plugin.
Register first. Its callback receives forwarded arguments/cwd when another launch
is suppressed; explicitly show/focus the existing window if desired. For deep links
enable the documented integration feature and validate forwarded URLs/paths.
Flatpak/Snap need explicit D-Bus service permissions for Linux single-instance behavior.
Test a second installed launch, not only two frontend tabs.

## Window State

[Guide](https://v2.tauri.app/plugin/window-state/).
Select which window properties and labels to persist/restore, and coordinate with
startup visibility and custom positioning. Avoid persisting a temporary splashscreen
as the main window. Test minimized/fullscreen states, DPI/monitor changes and corrupted
state. Restore a usable visible window instead of trapping users off-screen.
