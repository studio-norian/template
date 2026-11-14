# Native Quality, Testing, Distribution and Engagement

Sources: [Crashlytics](https://firebase.google.com/docs/crashlytics),
[Test Lab](https://firebase.google.com/docs/test-lab),
[App Distribution](https://firebase.google.com/docs/app-distribution),
[In-App Messaging](https://firebase.google.com/docs/in-app-messaging),
[platform libraries](https://firebase.google.com/docs/libraries).

These products have platform-specific SDK/artifact requirements. Route to the linked
Android, Apple, Flutter, Unity or C++ guide that matches the application; do not invent
equivalent firebase/* Web imports. Tauri mobile integration requires real native
configuration and a supported bridge, not merely loading the JS SDK.

## Crashlytics

Configure the supported native SDK, matching Firebase app identifiers and symbol/
mapping uploads. Record a test crash/nonfatal error and verify it resolves to useful
frames after app restart/upload. Handle collection/user-identity policy and avoid
sensitive keys/logs. Android NDK reporting does not automatically imply complete
cross-platform Rust/Tauri crash support. Verify the actual binary and symbols.

## Test Lab

Select Android instrumentation/Robo/game-loop or supported iOS XCTest/game-loop
workflow. Produce compatible test/app artifacts, choose device/OS/locale matrices,
provide isolated accounts/data and inspect screenshots/logs/failure reports.
Test Lab is not a desktop app test farm or a backend load-testing service. Record
flaky infrastructure versus deterministic product failures before retrying blindly.

## App Distribution

Use the supported Android/iOS console/CLI/CI flow with signed artifacts, tester groups
and release notes. Verify tester installation and platform signing/provisioning.
Distribution is separate from store publication and production updates. It does not
replace Tauri's desktop signing, notarization, installer or updater workflows.

## In-App Messaging

Configure a supported mobile SDK and Analytics event/audience dependencies; define
campaign triggers, display frequency, eligibility and suppression during sensitive
UI flows. Test campaign delivery and interaction measurement on real supported apps.
It is not an arbitrary web modal library or FCM background-push transport. Mantine
can present application-defined UI, but that alone does not implement this SDK.

For every native product, verify current platform/SDK minimums, exact artifact/app ID
and actual release behavior. Web build success is unrelated evidence.
