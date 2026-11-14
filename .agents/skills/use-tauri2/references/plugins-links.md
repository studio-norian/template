# Deep Links, Opener, and Notifications

## Deep Linking

[Guide](https://v2.tauri.app/plugin/deep-linking/) · package/plugin `deep-link`.
Configure desktop schemes and mobile schemes/domains. Handle initial links through
getCurrent and later links through onOpenUrl; dispose listeners and deduplicate if
startup delivery overlaps with a later event. A registered scheme is not trusted input:
parse scheme/host/path and validate parameters before navigating or mutating data.

On Windows/Linux links can arrive as process arguments. Integrate single-instance
with its deep-link feature when one process should handle them; register it first.
Runtime scheme registration is limited to supported desktop platforms; macOS/mobile
need configuration-time declarations. Installed-app behavior differs from dev launches.

Android verified App Links need assetlinks.json with application ID and signing
fingerprints. iOS Universal Links need associated domains and apple-app-site-association
served as documented over HTTPS with the correct team/bundle IDs. Custom URI schemes
do not provide the same domain-verification guarantee. Test debug/release IDs and
certificates separately, cold start, foreground launch and invalid link handling.

For OAuth-style redirects validate state/PKCE in the auth flow; receiving a URI alone
does not prove authentication or authorize arbitrary commands embedded in it.

## Opener

[Guide](https://v2.tauri.app/plugin/opener/).
Open URLs/files in the default or selected external application, or reveal a file
in its directory. Use URL versus path APIs correctly and configure the relevant
scope; default URL access does not imply unrestricted file opening. Mobile support
is more limited than desktop. Do not replace external opening with arbitrary shell
execution or navigate a privileged WebView to untrusted content unnecessarily.

Validate schemes and destinations before opening external data. Test absent handlers,
spaces/non-ASCII paths, denied scope and native cancellation/failure.

## Notifications

[Guide](https://v2.tauri.app/plugin/notification/).
Check/request OS permission, handle denial, and send a notification with an intentional
ID/content. Capability permission and OS permission are independent. Scheduling,
channels, attachments and interactive actions have platform-specific availability;
the documented actions API is mobile-only.

Register action/listener handling at the correct lifecycle stage. Handle notification
activation while the app is closed as well as active, and validate any payload used
for navigation. Avoid duplicate notifications after a reconnect or resumed task.
On Windows verify the installed app's identity/icon; development behavior can display
PowerShell identity and does not establish release delivery behavior.

Test permission denial, user-disabled notifications, scheduling/cancellation if used,
and actual delivery/activation on the target device. A resolved send call alone
does not prove a visible notification or a functioning action callback.
