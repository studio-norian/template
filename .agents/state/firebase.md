# Firebase State

Read when configuring Firebase, using its client/session or changing authorization.

## Current

- The starter includes the integration. Generated projects include the SDK, provider, rules and scripts with `--firebase`. The optional notifications module can install just the SDK for messaging and authentication. The sender uses a separate Admin SDK installation. npm downloads the pinned CLI on first use.
- Optional modular Web SDK; disabled unless `NEXT_PUBLIC_FIREBASE_ENABLED=true`
  and valid public configuration are present.
- `lib/firebase/` owns initialization and auth helpers;
  `providers/firebase-provider.tsx` exposes `useFirebase()` and
  `getFirebaseClient()`.
- Services: Auth (email/password and custom token), Firestore, Storage, Functions
  client and optional RTDB.
- Rules restrict signed-in users to their UID namespace; unknown paths are denied;
  Storage uploads are limited to 10 MiB.
- Items/preferences stay local; enabling Firebase does not migrate or sync them.
- Emulators: Auth 9099, Firestore 8080, Storage 9199 and RTDB 9000 for
  `demo-template`.

## Verified

- 2026-11-24: `npm run test:firebase:rules` passed all 5 authorization tests.
- Rules are not deployed to a cloud project. Cloud setup, billing, authorized
  domains and production IAM remain external.

## Limits

- No App Check, Analytics, Messaging, Remote Config, AI, SQL Connect or Function
  implementation.
- No native permissions were added; OAuth popup/redirect on Tauri origins is not
  assumed.
- Emulator evidence does not prove cloud or installed-device behavior.
