# Android and iOS Development

Sources: [prerequisites](https://v2.tauri.app/start/prerequisites/),
[development](https://v2.tauri.app/develop/),
[file associations](https://v2.tauri.app/learn/mobile-file-associations/),
[mobile windows](https://v2.tauri.app/learn/mobile-multiwindow/).

## Establish the target

Confirm Android/iOS is requested, the host can build it, and the required SDK/NDK,
JDK/Xcode, Rust targets, device/simulator, and signing team are available. Preserve
the shared library/mobile entry point and mobile crate types in Cargo.toml.
Use installed `tauri android`/`tauri ios` help before initialization/dev/build commands.

Generated native projects under gen/android and gen/apple may contain legitimate
customizations. Inspect before reinitializing or applying template migrations.
Keep native Android manifest/Gradle and iOS plist/entitlements/privacy changes in
the supported configuration path for the requested feature.

## Runtime differences

- A phone's localhost is not the development host; configure a reachable dev URL
  and required development transport settings without weakening release defaults.
- Touch, soft keyboard, safe areas, back navigation and orientation need explicit UI tests.
- Backgrounding can pause or kill the app; do not rely solely on final exit callbacks
  for saving durable state or assume desktop background tasks run indefinitely.
- Mobile paths are sandboxed and can be content/resource URIs rather than arbitrary
  desktop paths. Use picker/plugin semantics rather than inventing local filesystem paths.
- Desktop tray, process spawning, global shortcuts, and window behaviors may be absent.
  Consult the specific plugin support table and platform caveats before coding.

## Permissions and platform declarations

Tauri capability grants and OS runtime permission prompts are independent. Configure
both. Read each plugin's Android manifest and iOS usage-description/privacy-manifest
requirements; request sensitive permissions in context and handle denied/unavailable
states. Do not assume adding a capability string bypasses OS restrictions.

For file associations declare supported content types/intent/document handling as
the recipe specifies. Handle cold-start files and later open requests, validate
types/size, and respect access lifetime. Deep links/universal/app links have their
own association and signing requirements; see [links](plugins-links.md).

## Native extensions and verification

Use Kotlin/Java or Swift through the mobile plugin bridge when the capability is
not implemented in Rust/shared plugins. See [plugin authoring](plugin-authoring.md).
Exercise real hardware for biometric, camera, geolocation, NFC, and haptics where
simulators cannot reproduce behavior. Separate simulator success from device and
store-ready verification. See [mobile distribution](distribute-mobile.md) for signing.
