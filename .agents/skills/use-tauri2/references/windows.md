# Windows, Webviews, and Splashscreens

Sources: [window customization](https://v2.tauri.app/learn/window-customization/),
[splashscreen](https://v2.tauri.app/learn/splashscreen/),
[mobile multi-window](https://v2.tauri.app/learn/mobile-multiwindow/).

## Object model

A Window is a native container; a Webview renders content; WebviewWindow combines
them for the usual app window. Use the corresponding v2 Rust builders/JS namespaces,
not v1 Window aliases. Read installed APIs before choosing multi-webview features.

Configured windows are created from app.windows unless creation is explicitly
controlled. Give dynamically created windows unique stable labels and matching
capabilities. Labels determine access; titles are UI. Retain handles and track
creation/error/destruction so repeated clicks do not create duplicate labels.

## Implementation workflow

1. Define purpose, label, route/content, platform targets, capability and lifetime.
2. Choose config-time creation or runtime builder; resolve local URLs against emitted
   frontend routes. Static export must contain those routes.
3. Set intentional size/minimums, decoration/transparency, visibility and focus.
4. Handle close requests, navigation, resize/focus events and resource cleanup.
5. Verify multiple monitors, DPI, keyboard focus, minimize/restore, and last-window exit.

Use LogicalSize/LogicalPosition versus PhysicalSize/PhysicalPosition deliberately;
multiply/divide by the reported scale factor only when converting units. Persisted
positions can become invalid after monitor removal; restore to visible bounds.

## Custom window chrome

Custom title bars need accessible controls, drag regions, and the required window
operation permissions. Do not make interactive controls unintended drag targets.
Native title-bar overlays, traffic lights, transparency and vibrancy have OS-specific
support/constraints; test actual behavior rather than assuming visual parity.
Use documented current-window APIs and clean up event listeners on frontend unmount.

## Splashscreen and readiness

Start the main window hidden when appropriate, show a dedicated splashscreen, and
perform initialization without blocking the event loop. Coordinate native completion
with frontend readiness before switching visibility/focus. Keep an error/retry path
if initialization fails and avoid losing a one-time ready event emitted before listeners.

## Mobile differences

Read the mobile multi-window recipe for its supported version and native presentation
model. Do not assume desktop decorations, monitors, tray actions, or close-to-exit
semantics on Android/iOS. Test back navigation, lifecycle suspension/resume, and
permission matching for each webview actually created on the device.
