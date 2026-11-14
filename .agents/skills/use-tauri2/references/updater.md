# Signed Application Updates

Source: [updater](https://v2.tauri.app/plugin/updater/).

The updater is a desktop distribution mechanism with target-specific artifacts;
do not treat it as a replacement for Android/iOS store delivery. Check supported
formats and versions before designing the update channel.

## Trust and configuration

Updater signatures are mandatory and distinct from OS signing/notarization. Keep
the existing private signing key; ship its public-key contents (not a file path)
in plugin configuration. Losing the private key prevents signing updates trusted
by existing installations unless a separately planned migration path exists.

Enable bundle.createUpdaterArtifacts for the selected v2 format. The v1Compatible
mode is a migration tool, not a default for new v2 applications. Configure the actual
HTTPS endpoints, platform/architecture selection and release version.

Signing uses TAURI_SIGNING_PRIVATE_KEY and its password environment as documented.
These must reach the build process; ordinary `.env` loading is not assumed by the
updater tooling. Never print/store private key contents in docs or source files.

## Artifacts and endpoints

- macOS uses the generated application update archive/signature, not an arbitrary DMG.
- Windows v2 can reuse the supported MSI/NSIS installers with their signatures.
- Linux's documented updater format uses AppImage/signature; other package managers
  have their own distribution/update model.

Use the exact generated artifact bytes for the signature and manifest URL. Static
JSON and dynamic update endpoints have distinct response contracts; read the guide
for version, platform map, signature, URL, notes/date and no-update responses. Check
the current platform keys rather than guessing from OS display names. Endpoint
fallback does not retry every malformed successful response in the same way as HTTP errors.

## Client flow

1. Check for updates, handling none/error and unsupported target.
2. Present the app's intended update UX; coordinate unsaved work and background jobs.
3. Download/install with progress that handles unknown lengths and network errors.
4. Relaunch through the supported process mechanism when required; installation
   behavior differs by OS, including Windows process exit during installation.
5. Confirm the new installed version and retained user data after restart.

Test from an older installed release to a newer signed release on each target,
including invalid signature, interrupted download and no-update behavior. A successful
build or manifest fetch alone does not verify the updater. Uploading artifacts or
promoting a release channel is a separate external publication action.
