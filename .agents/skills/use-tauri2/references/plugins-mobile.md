# Mobile Hardware Plugins

Follow [mobile setup](mobile.md) and [plugin integration](plugins.md). Use the actual
support table, native manifest/plist/entitlement requirements and OS permissions.
Provide useful unavailable/denied/cancelled states; device capabilities are not uniform.

## Barcode Scanner

[Guide](https://v2.tauri.app/plugin/barcode-scanner/).
Use camera permission checks/request, select supported barcode formats, start scan,
and cancel/restore UI when leaving the flow. Configure documented camera usage
descriptions and presentation requirements. Validate scanned strings as data, not
commands or automatically trusted URLs. Verify duplicate detections, cancellation,
denied camera access and real-device orientation/background behavior.

## Biometric

[Guide](https://v2.tauri.app/plugin/biometric/).
Check availability/enrollment, then authenticate with the intended prompt/fallback
policy. Distinguish cancellation, lockout, unsupported hardware and failed authentication.
The documented plugin targets Android/iOS; do not assume desktop Touch ID support
because a Mac has a fingerprint sensor.

Biometric verification is a local device gate, not an automatic remote login or
secret encryption mechanism. Newer biometric_cipher functionality has its own
explicit permission and API contract; default authenticate/status grants do not
include it. Verify supported version and native key lifecycle before using encryption.

## Geolocation

[Guide](https://v2.tauri.app/plugin/geolocation/).
Choose a one-time position versus a watch. Request the appropriate OS permission,
configure accuracy/timeout/cache needs, and clear watches on teardown. Handle absent
altitude/heading/speed and coarse/denied results. Background location requires separate
platform capability/design work; a foreground watch does not guarantee background tracking.

## Haptics

[Guide](https://v2.tauri.app/plugin/haptics/).
Use selection/impact/notification feedback or vibration appropriate to the interaction.
Do not make vibration the only success/error signal. Android devices vary widely;
an API call succeeding does not guarantee the same tactile output on every device.
Verify physical hardware and gracefully support unavailable/reduced feedback.

## NFC

[Guide](https://v2.tauri.app/plugin/nfc/).
Check availability, configure required usage descriptions/entitlements and tag
technologies, then scan/read or write with deliberate session ownership. NDEF and
generic tag data are different representations. Validate records after scanning even
when filters are configured; documented filtering is Android-specific.

`keepSessionAlive` can preserve the scanned tag for a following write; otherwise
writing can rescan. Close sessions on completion/cancel/background and handle tags
leaving range, read-only/insufficient-capacity tags, and partial failures. Confirm
Rust versus JS API feature parity before choosing the implementation boundary.
