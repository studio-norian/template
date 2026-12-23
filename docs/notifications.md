# Optional push notifications

New products with notifications disabled keep optional sources in `scripts/project/notifications.gz`. Preview installation with `npm run module:add -- --name notifications --dry-run`. Omit `--dry-run` to restore the sender, worker and adapters. Existing custom files require review before replacement.

For an older product, first [migrate the template](template-updates.md#upgrade-to-v040-template). The migration installs the integration points and preserves the product's module selection. Check `config/capabilities.json` before adding the module again.

Create a project with `npm run project:init -- --name "My App" --notifications` or run
`npm run module:add -- --name notifications --dry-run` and then repeat without
`--dry-run` in an existing project. Use current stable Rust (at least 1.93 for the
optional dependency graph). This installs the Firebase browser adapter, enables the
Tauri notifications plugin, grants its scoped permissions and configures development
Apple entitlements. Review custom entitlements before merging. The default template
keeps the plugin off. All targets build without provider credentials.

## Client setup

For a local test, enable the module, set only `NEXT_PUBLIC_PUSH_ENABLED=true` and rebuild. Use **Settings → Notifications → Local test**. The remote setup warning is expected until the sender and identity are configured.

For remote delivery, set these public build values in `.env.local` or the build environment and rebuild. This example uses anonymous Firebase Auth.

```dotenv
NEXT_PUBLIC_PUSH_ENABLED=true
NEXT_PUBLIC_PUSH_URL=https://push.example.org
NEXT_PUBLIC_PUSH_ANONYMOUS=true
NEXT_PUBLIC_PUSH_PROJECT_ID=
NEXT_PUBLIC_PUSH_API_KEY=
NEXT_PUBLIC_PUSH_APP_ID=
NEXT_PUBLIC_PUSH_MESSAGING_SENDER_ID=
NEXT_PUBLIC_PUSH_VAPID_KEY=
```

Use the Web app configuration from the same Firebase project as the sender.
The client also accepts matching `NEXT_PUBLIC_FIREBASE_*` values. The `NEXT_PUBLIC_PUSH_*` values take precedence when both are set. For anonymous installations
enable anonymous authentication in Firebase. For user delivery add the Firebase
module, enable NEXT_PUBLIC_FIREBASE_ENABLED, leave anonymous mode off and use your
product's sign-in flow. The Firebase session supplies the identity automatically.

Run `npm run doctor` for web or `npm run doctor -- --target android` for Android.
In Settings, try a local notification even before configuring the sender. Enable remote notifications on each device. Permission is requested only on
user action. Test local display and then remote delivery. A successful send indicates
provider acceptance or queueing. Check the OS for final display. Disable before
switching accounts or removing the module. Offline removal retries on reconnect
while the module is enabled. Clearing storage can leave a registration until expiry.
Disabling the build flag hides controls and stops synchronization. It does not revoke
registrations already on the server.

## Platform requirements

- Web uses HTTPS (or localhost), Web Push, a public Firebase VAPID key and
  `/push-worker.js` at the site root. Keep the worker accessible as JavaScript.
  Send FCM data messages with title, body, route and id. Clicks resolve only to
  configured views and fall back to home.
- Android uses FCM. Supply `src-tauri/gen/android/app/google-services.json`
  locally or set the GitHub Actions secret PUSH_ANDROID_JSON to its raw JSON contents. Register both the release
  package and the debug package with its .debug suffix. Use Google Play services.
- iOS and macOS use APNs directly. Enable Push Notifications for the bundle IDs,
  provision, sign and test on devices. Match the development entitlements to the
  sandbox and use production entitlements and profiles for distribution. Configure
  APNS_TEAM_ID, APNS_KEY_ID, APNS_KEY_FILE (private .p8 path), APNS_IOS_TOPIC
  and APNS_MACOS_TOPIC (bundle IDs) only on the sender. Set APNS_ENV=production
  for production. Keep development and production registrations separate.
- Windows needs a packaged identity and WNS channel, plus WNS_PACKAGE_SID and
  WNS_CLIENT_SECRET on the server. Windows without a channel and Linux poll every
  30 seconds while running. Up to 20 pending messages survive for one hour. They
  cannot wake a closed app. Native click behavior depends on OS activation support.

## Trusted sender

Install independently with `npm --prefix push-server ci --ignore-scripts`.
Use Application Default Credentials or point GOOGLE_APPLICATION_CREDENTIALS at a
private file outside the repository. Enable Firestore and Firebase Cloud Messaging.
Keep Firestore collections `_pushDevices` and `_pushTokens` private to Admin.
Deny direct client access, including through any overlapping rules. Grant only
required service permissions. Never put sender secrets in public variables.

Set PUSH_ORIGINS to comma-separated exact frontend origins including applicable
WebViews (for example https://app.example.org,tauri://localhost,https://tauri.localhost).
Run `npm --prefix push-server start`. HOST and PORT default to 127.0.0.1 and 8080.
Expose through an HTTPS proxy with body limits, rate limits and quotas, especially
for anonymous accounts. Avoid logging tokens, authorization headers and bodies.
Registration, testing and polling use verified Firebase ID tokens. Revocation uses
a random device secret stored locally so it can complete after sign-out. The test
endpoint sends a fixed message once per installation per 30 seconds.

Call the sender from trusted Node code after authorizing the business event.

```js
import { createSender } from "./push-server/server.mjs";
const sender = createSender();
const results = await sender.sendToUser(uid, {
  title: "Update",
  body: "Open the app for details.",
  route: "/settings",
});
```

Inspect settled results for failures. Keep sensitive data out of notification
payloads. The app refreshes registrations on startup, resume and periodically.
Devices expire after 30 days without refresh. Schedule cleanup of expired documents
and corresponding token mappings in your environment. Test permission denial,
account changes, foreground, background, cold start and invalid tokens against a
staging project before distributing signed builds. Run `npm run test:notifications`
for offline contract checks.
