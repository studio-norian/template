# Android and iOS Distribution

Sources: [Android signing](https://v2.tauri.app/distribute/sign/android/),
[Google Play](https://v2.tauri.app/distribute/google-play/),
[iOS signing](https://v2.tauri.app/distribute/sign/ios/),
[App Store](https://v2.tauri.app/distribute/app-store/).

## Android

1. Verify application ID, release/versionCode, target architectures, manifest/plugin
   requirements, icons and current Android SDK/store requirements.
2. Reuse the intended keystore/alias and configure Gradle release signing through
   the documented private properties/CI mechanism. Do not commit keystore/password files.
3. Build the appropriate AAB for Play or APK for the requested device/testing channel.
   Debug signing/application-ID suffixes are not release identity.
4. Verify signatures and install/test a release build on representative devices.
5. For requested Play delivery, use the correct application/account, track, signing
   setup and current store metadata. Upload-key signing and Play App Signing differ.

Tauri can derive versionCode from the app version or use an explicit override;
preserve monotonicity and existing release conventions. Do not reset numbering
because a new frontend version scheme is introduced. Verify deep-link association
fingerprints against the signing certificate actually used for distributed installs.

## iOS

Build/sign on a supported macOS/Xcode environment. Match bundle identifier,
development team, entitlements, provisioning profile and certificate. Automatic
signing uses Xcode/account or configured App Store Connect API credentials; manual
signing supplies the documented certificate/password/profile inputs.

Select the correct export/distribution method. A simulator build does not prove
device signing or App Store distribution. Use the current Tauri iOS/Xcode workflow
for archives, bundle versions and exported artifacts. Check icons, usage descriptions,
privacy manifests and native plugin dependencies against actual selected features.

## Shared release workflow

Validate production frontend assets without a development server, suspend/resume,
permission denial, cold-start notification/link/file handling, migrations and upgrade
over an older install. Use physical devices for hardware APIs. Review what changes
when a store re-signs/distributes the app or applies app thinning.

App Store Connect/Play Console registration, upload, processing, testing-track rollout,
review and public availability are distinct stages. Run only the requested external
actions and report actual acceptance state. Tauri's desktop updater is not a generic
mobile-store update mechanism.
