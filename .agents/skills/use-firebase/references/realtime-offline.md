# Realtime Listeners and Offline Behavior

Sources: [listeners](https://firebase.google.com/docs/firestore/query-data/listen),
[offline data](https://firebase.google.com/docs/firestore/manage-data/enable-offline),
[RTDB offline](https://firebase.google.com/docs/database/web/offline-capabilities).

## Subscription lifecycle

Use onSnapshot/onValue for an intentional live view, or a one-shot read for a fetch.
Attach only the required document/query/path, provide error handling and return the
unsubscribe function. Listener callbacks are not React renders; validate their data
before updating accepted application state. Never subscribe inside a queryFn that
returns before the listener lifecycle is managed.

When the identity/query changes, detach the old subscription and ignore callbacks
from its generation. Handle React Strict Mode mount-cleanup-remount. A terminal
Firestore listener error requires resolving its cause and a deliberate new subscription.
Unsubscribe stops listening; it does not undo a write already issued.

## Firestore cache

Web persistent caching is an explicit initialization choice. Use initializeFirestore
with memoryLocalCache or persistentLocalCache and an appropriate tab manager supported
by the installed SDK. Do not initialize conflicting settings after getFirestore.
Check IndexedDB and environment support; a persistent browser cache can survive logout.

Snapshot metadata distinguishes fromCache and hasPendingWrites. A cached empty result
is not proof that the server has no records. Request metadata changes if the UI must
observe state changes that do not change document contents. Use getDocFromServer/
getDocsFromServer when server freshness is mandatory, accounting for offline failure.

Queued writes reconcile when reconnected; concurrent changes generally use last-write
wins at the affected document fields, not automatic semantic conflict merging. Design
version/conflict UX for collaborative editing. waitForPendingWrites is useful for
acknowledgment workflows, but does not replace per-operation error handling.

## Shared devices and logout

Stop listeners and clear identity-scoped application caches first. If product policy
requires removing Firestore persistence, follow the SDK's termination/clear-persistence
preconditions, including other tabs/windows. Do not claim signOut clears it or that
clearing cache guarantees forensic erasure. Test actual account-switch visibility.

RTDB Web offline state does not persist across browser sessions like Firestore's
optional persistent cache. Test disconnect/reload behavior for the selected product.
Query cache persistence is a third, separate layer and should not be added merely
to duplicate Firebase's synchronization engine.
