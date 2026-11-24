# Firebase Integration

Read when configuring Firebase, consuming its client/session, or changing authorization.
The modular Web SDK is installed. `lib/firebase/` owns initialization and auth helpers;
`providers/firebase-provider.tsx` is mounted inside the existing Query provider.

## Cloud setup

1. Register a Web app in Firebase, copy `.env.example` to `.env.local`, set
   `NEXT_PUBLIC_FIREBASE_ENABLED=true`, and copy its exact API key, auth domain,
   project ID, app ID and Storage bucket. Sender ID is optional.
2. Create a Firestore Standard edition, Native mode default database and Storage
   bucket in your chosen locations. Some products require billing. Enable Auth's
   Email/Password provider and add your web/localhost domains to authorized domains.
3. Optional RTDB: create the instance and copy its HTTPS URL into
   `NEXT_PUBLIC_FIREBASE_DATABASE_URL`; otherwise `client.database` is null.
   Set `NEXT_PUBLIC_FIREBASE_FUNCTIONS_REGION` to match deployed callable functions.
4. Run `npx firebase login`, then
   `npm run firebase:deploy:rules -- --project YOUR_PROJECT_ID`. Review existing
   cloud rules first: deployment replaces selected rules/index configuration. Without
   RTDB use `npx firebase deploy --project YOUR_PROJECT_ID --only firestore:rules,firestore:indexes,storage`.
5. Restart development after env edits. Rebuild web/Tauri exports for new values:
   `NEXT_PUBLIC_*` is compiled into the bundle, not read from hosting at runtime.

Env values are public identifiers, **not permissions**. Creating resources, enabling
providers, billing, authorized domains and deploying rules remain cloud setup steps.
No production project/alias is checked in; deployment is never automatic. Never embed
Admin/service-account credentials or OAuth secrets in this app or its Rust binary.

## Public API

`useFirebase()` from `@/providers/firebase-provider` exposes `status`, `user`, `client`
and `error`. Status starts `loading`, then `authenticated` or `unauthenticated`.
Without opt-in it becomes `disabled`; invalid config/initialization gives `error`
without unmounting the app. Features render appropriate states; no login screen is added.

`await getFirebaseClient()` from `@/lib/firebase/client` returns the same initialized
`{ app, auth, firestore, storage, functions, database }`. It rejects outside the browser
or when disabled. Use modular SDK operations in effects/event handlers, not prerender:

```ts
import { doc, getDoc, setDoc } from "firebase/firestore";
import { getFirebaseClient } from "@/lib/firebase/client";

const client = await getFirebaseClient(); // Inside an event handler or client service.
await client.auth.authStateReady();
const user = client.auth.currentUser;
if (!user) throw new Error("Sign in first.");
const settings = doc(client.firestore, "users", user.uid, "data", "settings");
await setDoc(settings, { language: "es" });
const snapshot = await getDoc(settings);
// Parse snapshot.data() with the feature's domain schema before consuming it.
```

Storage: use `ref(client.storage, 'users/<uid>/file')` and `uploadBytes` from
`firebase/storage`. Call existing functions with
`httpsCallable(client.functions, 'yourCallable')(input)` from `firebase/functions`.
Callable generic types alone do not validate responses. RTDB uses `ref/get/set` from
`firebase/database` with `client.database` after checking it is configured.

Auth helpers from `@/lib/firebase/auth`:

- `registerWithEmail(email, password)`, `signInWithEmail(email, password)`.
- `signOutFirebase()`, `resetFirebasePassword(email)`, `sendFirebaseVerificationEmail()`.
- `signInWithFirebaseToken(token)` for tokens issued by a trusted backend.

Firebase error codes are preserved for feature-specific translations. Reset/verification
emails use Firebase's hosted action handler/templates. Deleting an Auth user does not
automatically delete their data. Interactive OAuth needs a supported browser/native
handoff; popup/redirect is not assumed to work on Tauri origins.

## Lifecycle and ownership

- Initialization is browser-only, concurrent-safe and retained across HMR. Config
  changes require reload; failed initialization stays explicit until reload. Disabled
  Firebase does not load SDK services.
- Auth owns credentials/token refresh. Local persistence falls back to session/memory.
  The provider owns one token observer, unsubscribes and ignores late events.
- Firestore uses memory cache, not disk persistence; cached reads are not a server
  freshness guarantee. Tokens and Firebase records are not mirrored into Zustand.
- Use `firebaseQueryKey(projectId, uid, ...parts)` with Query and enable private queries
  only when authenticated. The provider removes the reserved `firebase` prefix on
  identity changes/errors/unmount, retaining unrelated queries. Never reuse previous-user
  placeholder data. Feature listeners/mutation callbacks must handle identity changes
  and stale callbacks themselves; the provider cannot clean up listeners it does not own.
- Items/preferences remain local. Activation does not migrate them or change storage.

## Authorization

All unspecified paths are denied. Signed-in users manage only their UID namespace:

| Service | Private namespace |
| --- | --- |
| Firestore | `/users/{uid}/data/{document...}`, including nested collections |
| RTDB | `/users/{uid}/data/...` |
| Storage | `/users/{uid}/...`; uploads/updates at most 10 MiB |

Authorization uses the authenticated UID in the path, never a client role/owner field.
Root user profiles/role paths are denied. Add domain field/type validation, sharing and
file-type restrictions with features. Generic private values must not become trusted
authorization claims. Storage download-token URLs are shareable bearer links; prefer
authenticated SDK reads for private content rather than distributing those URLs.

## Emulators and verification

Use repository-compatible Node and Java 21+. First startup downloads emulator binaries.
`npm run firebase:emulators` starts Auth 9099, Firestore 8080, Storage 9199 and RTDB 9000
on localhost for `demo-template`; Ctrl+C stops them.

For app development use the full variable names from `.env.example` with enabled=true,
useEmulators=true, projectId=`demo-template`, apiKey=`demo-key`, appId=`demo-app`,
authDomain=`demo-template.firebaseapp.com`, storageBucket=`demo-template.appspot.com`,
and optional databaseURL=`https://demo-template-default-rtdb.firebaseio.com`.
Host defaults to `127.0.0.1`.

Emulators require a demo project and are rejected in production builds. Connections
are made before operations. Functions points to port 5001, but no backend implementation
is included: run your backend emulator there for callable tests. Missing emulators fail
rather than falling back to a live demo project. On a device, localhost means the device;
deliberately configure a reachable host and emulator network bindings.

`npm run test:firebase:rules` starts/stops demo emulators and runs real client tests for
owner CRUD, outsider/unauthenticated denial, unknown paths, Storage size and sign-out.
It needs free ports/Java and initial downloads; separate from the offline unit gate.
`npm run test:unit` covers config, initialization/HMR and session/cache lifecycle.

Verified locally on 2026-11-24: `test:firebase:rules` passed all 5 tests with exit 0.
Permission-denied logs are expected in rejection tests. Rules have not been deployed
to a cloud project.

Emulators do not establish production IAM, billing, indexes, OAuth or WebView behavior;
cloud and installed-device verification remain project-specific steps.

## Product limits

This is client wiring, not a trusted Admin runtime. No native permissions were added.
App Check, Analytics, Messaging/service workers, Remote Config, AI, SQL Connect and
Function implementations are not activated; their provider, consent, schema and platform
decisions need product-specific setup. Email/password and custom-token Auth are provided.
