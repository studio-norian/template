# Windows Installers, WebView2, Signing, and Store

Sources: [installer](https://v2.tauri.app/distribute/windows-installer/),
[signing](https://v2.tauri.app/distribute/sign/windows/),
[Microsoft Store](https://v2.tauri.app/distribute/microsoft-store/).

## Installer choice

Tauri supports WiX MSI and NSIS setup executables. MSI production requires Windows
tooling; optional VBScript support can matter for WiX/light.exe failures. The guide
describes constrained NSIS cross-build workflows, but native/CI Windows builds are
the more representative verification path. Cross-build signing needs suitable tools.

Choose architecture, per-user/per-machine install mode, language, shortcuts and
upgrade/uninstall behavior. Keep application identity and installer upgrade identifiers
stable. Custom WiX fragments/templates and NSIS hooks are executable packaging logic:
review their file paths, privilege context and effects rather than copying a template.

## WebView2

Choose downloaded bootstrapper, embedded bootstrapper, offline installer, fixed
runtime or documented skip behavior based on target deployment constraints. These
choices change installer size, offline availability and runtime servicing ownership.
If skipping installation, establish that the target has a compatible runtime.
Check minimum supported WebView2/OS versions and required native libraries.

Test on a clean machine/VM without developer tools and, if required, without network.
Verify installation, first launch, upgrade, uninstall, notifications, associations
and sidecar paths under the chosen install mode. Resource directories may require
elevated writes; use app-data storage instead of changing installed files.

## Code signing

Use the issuer-supported certificate/hardware/cloud signing process and timestamping.
The site's older exportable OV certificate walkthrough applies only to certificates
from its stated historical period; current OV/EV key handling differs. Use custom
sign commands when the selected provider requires them, with correctly quoted paths
and secrets supplied through the established mechanism.

A valid signature does not guarantee immediate SmartScreen reputation. Current
guidance does not promise instant trust even for EV certificates. Smart App Control
adds separate restrictions on some Windows systems. Verify signature status and
actual installation behavior rather than claiming that signing suppresses every warning.

## Microsoft Store

Follow the current Store guide for the selected submission format/channel, installer
URL and metadata requirements. Do not assume every direct-download installer is a
Store-ready package. Preserve publisher/product identity and the app's chosen update
mechanism. Store publication requires the actual account/submission request, not
merely a successful NSIS/MSI build.
