# Projects, SDK Setup and Initialization

Sources: [Web setup](https://firebase.google.com/docs/web/setup),
[projects](https://firebase.google.com/docs/projects/learn-more),
[API keys](https://firebase.google.com/docs/projects/api-keys),
[release notes](https://firebase.google.com/support/release-notes/js).

## Workflow

1. Inspect package.json/lockfile and existing Firebase modules. Distinguish firebase
   client, firebase-admin, firebase-functions and firebase-tools; versions differ.
2. Select an existing project or create the requested environment, register the
   appropriate app and obtain its actual configuration. An app ID is not a project ID.
3. Select exact compatible package versions according to project dependency rules.
   Documentation sampled on 2026-11-13 uses JS 13.3.0; this is an observed example,
   not a permanent latest-version recommendation. Check exports and release notes.
4. Import only required modular services: firebase/app, firebase/auth,
   firebase/firestore, firebase/database, firebase/storage or firebase/functions.
5. Initialize services once per app/runtime. Choose Firestore settings, Auth
   persistence and emulator connections before the first operation.

## Lazy client app pattern

This function accepts already validated public configuration. Call it at the browser
runtime boundary, not during build-time rendering. Service initialization is separate.

```ts
import { getApp, getApps, initializeApp, type FirebaseOptions } from 'firebase/app';

export function getClientApp(config: FirebaseOptions) {
  if (typeof window === 'undefined') {
    throw new Error('Firebase client initialization requires the browser runtime');
  }
  return getApps().some((app) => app.name === '[DEFAULT]')
    ? getApp()
    : initializeApp(config);
}
```

Configuration must stay immutable for that app name. Use explicit named apps for
multiple projects; never reuse a default app with a different environment's config.
Avoid duplicate emulator connection calls during HMR by owning service initialization
in one idempotent module, with a lifecycle compatible with the actual bundler.

## Configuration boundaries

- Firebase web config and restricted Firebase API keys identify a project; they are
  public client configuration. Rules/IAM authorize data access, App Check attests apps.
- Service-account private keys, Admin credentials and third-party provider secrets
  belong in trusted services. Never embed them in Next public variables or Rust bundles.
- NEXT_PUBLIC values are compiled into the static artifact. Changing a host environment
  after export does not update them; use a deliberate runtime public-config mechanism
  if deployments need it, and validate its origin/project identity.
- Read actual databaseURL and storageBucket values. New buckets use
  PROJECT_ID.firebasestorage.app; older ones can use PROJECT_ID.appspot.com.

Verify repeated initialization, missing config, wrong project, named app separation
and production/emulator selection before adding UI consumers.
