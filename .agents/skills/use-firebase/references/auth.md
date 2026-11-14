# Authentication and Session Lifecycle

Sources: [start](https://firebase.google.com/docs/auth/web/start),
[manage users](https://firebase.google.com/docs/auth/web/manage-users),
[persistence](https://firebase.google.com/docs/auth/web/auth-state-persistence),
[link accounts](https://firebase.google.com/docs/auth/web/account-linking),
[users](https://firebase.google.com/docs/auth/users).

## Session owner

Firebase Auth owns credentials and token refresh. Represent initial state as
unresolved, then signed-in/signed-out via onAuthStateChanged; currentUser being null
before initialization is not a confirmed sign-out. Use onIdTokenChanged when claims
or token refresh matter. Return the observer's unsubscribe on teardown.

Set persistence before sign-in: local, session or in-memory according to environment
and product behavior. initializeAuth permits explicit dependencies where supported;
do not call it after getAuth initialized the same instance with different options.
Never persist User objects or ID/refresh tokens in Zustand/Query as an auth store.

## Account operations

- Await createUserWithEmailAndPassword, signInWithEmailAndPassword and signOut.
  UI success follows the actual operation and session observer, not a local flag.
- Validate form drafts with RHF/Zod; the Firebase service still enforces provider
  constraints. Map stable auth error codes to translated messages.
- Implement verification email, reset email and action-code completion as distinct
  flows. Validate continue URLs and authorized domains; do not expose account existence
  through custom UX that defeats configured enumeration protection.
- Sensitive operations can require recent authentication. Reauthenticate with the
  correct provider, then retry once deliberately; do not loop silently.
- Use linkWithCredential or the appropriate linking flow to preserve a UID. Signing
  into another provider can switch accounts instead. Plan collision/merge behavior.
- Anonymous upgrade preserves the intended identity through linking; anonymous data
  needs a retention/cleanup policy and verified ownership throughout the upgrade.
- Deleting Auth users does not automatically remove their Firestore/Storage data.
  Coordinate backend cleanup and retention; do not assume cross-product atomicity.

## Account changes

Stop previous identity's listeners, invalidate late callbacks, remove sensitive
Query entries and clear dependent drafts. Auth signOut does not erase Firestore's
persistent cache. Handle that storage policy separately. Do not show previous-user
data during the unresolved state, including when a different window changes session.

Verify first load, reload, sign-in cancellation/failure, expired credentials,
reauthentication, sign-out and A-to-B account switching. Use [providers](auth-providers.md)
for provider-specific prerequisites and [admin](admin.md) for trusted verification.
