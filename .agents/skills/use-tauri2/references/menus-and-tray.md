# Native Menus and System Tray

Sources: [window menu](https://v2.tauri.app/learn/window-menu/),
[system tray](https://v2.tauri.app/learn/system-tray/).

## Menus

Use v2 Menu/Submenu/MenuItem/CheckMenuItem/IconMenuItem/PredefinedMenuItem APIs in
Rust or `@tauri-apps/api/menu`. Give actionable items stable unique IDs, route handlers
by ID, and update checked/enabled state from actual application state. Native edit
items and keyboard accelerators should preserve platform conventions.

Menus may attach to the app or a window depending on platform. macOS's app-wide menu
behavior is not identical to a Windows/Linux per-window menu. Check availability of
item types, icons, separators, accelerators, and predefined actions on the target.
If the frontend creates/modifies menus, grant the exact core:menu permissions needed.

## Tray

Enable the required `tray-icon` Cargo feature before using tray APIs. Build a tray
with an appropriate icon, tooltip/menu, and event handler; retain its native/resource
handle for the required lifetime. Creating a Rust object and immediately dropping
its only owner can remove UI unexpectedly. JS-backed resources also need deliberate
close/disposal when no longer used.

Left/right click, menu-on-click, tooltip support and tray availability differ across
platforms and Linux desktop environments. Supply suitable template/monochrome icons
where the platform expects them, and test scale/dark appearance. Tray is a desktop
feature; mobile targets need a different interaction design.

## Close, hide, and quit

For tray-first apps distinguish window close → hide from explicit Quit → process exit.
Prevent close only for the intended workflow; an unconditional exit prevention can
make the app impossible to quit. When activating a tray action, restore/show/focus
the correct existing window instead of creating duplicates. Persist/flush data and
stop tasks/sidecars on the true exit path.

Verify accelerator actions, disabled states, native edit items, repeated tray clicks,
close/reopen, OS shutdown, and explicit quit. Browser UI testing alone cannot verify
native menus/tray, and a compiled feature flag does not prove the desktop shell
actually displays the tray icon.
