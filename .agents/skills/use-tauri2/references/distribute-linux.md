# Linux Packaging and Signing

Sources: [AppImage](https://v2.tauri.app/distribute/appimage/),
[Debian](https://v2.tauri.app/distribute/debian/),
[RPM](https://v2.tauri.app/distribute/rpm/),
[AUR](https://v2.tauri.app/distribute/aur/),
[Flatpak](https://v2.tauri.app/distribute/flatpak/),
[Snap](https://v2.tauri.app/distribute/snapcraft/),
[signing](https://v2.tauri.app/distribute/sign/linux/).

## Runtime baseline

Build against the oldest intended baseline that provides required WebKitGTK 4.1
and other native dependencies. Current guides cite Ubuntu 22.04/Debian 12 as baseline
examples; verify actual target support rather than treating these as universal minima.
Newer glibc-linked builds can fail on older systems even when compilation succeeded.
GUI launch PATH differs from shell profiles; bundle/resolve required helpers explicitly.

## Package formats

| Format | Implementation and verification |
| --- | --- |
| AppImage | Bundles many runtime libraries; verify host/glibc/FUSE-related compatibility, executable bit, and target architecture. It is not independent of every host component. |
| Debian | Configure dependencies, desktop metadata, custom file mappings and only necessary maintainer scripts. Install with dependency resolution on the intended distribution. |
| RPM | Set requirements/license/custom files and script hooks deliberately; inspect package metadata, install/upgrade/remove effects. |
| AUR | Maintain the appropriate PKGBUILD/source or binary recipe, checksums, architecture and .SRCINFO; build in a clean Arch environment before requested publication. |
| Flatpak/Flathub | Choose runtime/SDK, AppStream metadata, manifest/source generation and sandbox finish-args; test within that runtime. Flathub submission/review is separate. |
| Snap | Configure snapcraft base, confinement, GNOME/native libraries and needed plugs/slots; test the confined installed snap, then follow the requested channel publication. |

AppImage multimedia support may require bundling GStreamer frameworks/plugins through
the documented option; this affects size and licensing. Test actual media codecs,
not just opening the WebView. AppImage updater signatures are separate from optional
embedded distribution signatures.

For Flatpak/Snap inspect portals, filesystem/network access, tray integration and
single-instance D-Bus permissions. Tauri capabilities do not grant sandbox permissions.
Do not solve a single missing portal by switching the entire package to unrestricted
access. App IDs/desktop filenames/metainfo/D-Bus names must be consistent.

## Signing

Linux package signing is format/channel-specific. The AppImage guide documents GPG
signing variables and forcing failure if signing fails. Embedded AppImage signatures
are not automatically validated on every launch; publish authentic verification
information and verify with the appropriate tool. RPM/repository signing and Debian
repository trust are different workflows. Reuse the release identity and preserve keys.

## Acceptance

Test clean install, package dependencies, desktop launcher/icon, native dialogs/tray,
resources, data preservation on upgrade, and remove behavior for each advertised
format. A binary launched from target/release does not verify a confined Flatpak/Snap
or a clean-system Debian/RPM installation.
