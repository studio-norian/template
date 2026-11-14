# macOS Bundles, DMGs, Signing, and App Store

Sources: [app bundle](https://v2.tauri.app/distribute/macos-application-bundle/),
[DMG](https://v2.tauri.app/distribute/dmg/),
[signing](https://v2.tauri.app/distribute/sign/macos/),
[App Store](https://v2.tauri.app/distribute/app-store/).

## Bundle and disk image

Build on a supported Apple host/toolchain. Choose Apple Silicon, Intel or universal
output and provide compatible native dependencies/sidecars for every architecture.
An .app directory contains executable, resources, Info.plist and any bundled frameworks;
a DMG is its distribution container, not the updater archive.

Use bundle.macOS configuration and the documented Info.plist merge to add platform
values. Avoid overriding generated identifier/version inconsistently. Localized
InfoPlist.strings can be bundled as resources. Set minimum system version, file/URL
associations, entitlements and usage descriptions according to actual app features.

DMG configuration controls presentation and installation layout; test mounting and
drag-to-Applications behavior. Launch from Finder/Applications as well as terminal:
GUI launches do not inherit shell profile PATH or arbitrary dev environment variables.
Nested resources and sidecars must resolve from the installed bundle.

## Signing and notarization

Use Developer ID Application for distribution outside the store, and the appropriate
Apple Distribution/store workflow for App Store delivery. Preserve existing identity.
APPLE_SIGNING_IDENTITY or the documented config selects the local signing identity;
CI certificate import uses its configured secret certificate/password mechanism.

Notarization requires supported Apple credentials (App Store Connect API key or the
documented Apple ID/app-specific password/team flow). Distinguish signing, notarization
submission/result and stapling. Check the current CLI's stapling flags rather than
using historical environment variables blindly. Sign nested executables/frameworks
appropriately and verify the complete package.

Ad-hoc signing is useful in limited local/testing situations but does not establish
Developer ID trust or bypass Gatekeeper for distributed apps. A free development
identity is not equivalent to distribution/notarization capability.

## App Store

Register the intended bundle ID and use store-specific signing/provisioning/export.
Review sandbox entitlements, allowed file access, app metadata and required privacy
declarations. Do not assume a direct-download build with broad filesystem/process
behavior is automatically store-compatible. Increment the required build version.

Verify a signed installed launch, quarantine/Gatekeeper behavior for the distribution
channel, native plugin capabilities, resources and update/data continuity. Uploading
to App Store Connect, passing processing and obtaining review approval are separate
results; report only the stages actually completed.
