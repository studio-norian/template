# Realtime Database: Trees, Queries and Presence

Sources: [structure](https://firebase.google.com/docs/database/web/structure-data),
[read/write](https://firebase.google.com/docs/database/web/read-and-write),
[lists](https://firebase.google.com/docs/database/web/lists-of-data),
[offline/presence](https://firebase.google.com/docs/database/web/offline-capabilities),
[rules](https://firebase.google.com/docs/database/security).

## Model and write

Use a shallow JSON tree with access-scoped paths; reads include all descendants.
Avoid listeners at database root. Denormalize relationship indexes intentionally.
Configure the actual instance databaseURL; multiple instances need explicit routing.

- set replaces the node and children; update changes addressed paths.
- Multi-location update can atomically fan out data within one database instance.
- push generates list keys; preserve the key for retry/reconciliation.
- null/remove deletes data; it is not a stored nullable record like a Firestore field.
- runTransaction may rerun and initially receive null. Keep callbacks pure and handle
  absent data. Avoid set/update overwriting a location with active transactions.
- serverTimestamp and atomic increment have service-defined wire semantics.

## Read and query

Use get for intentional one-shot reads, onValue for an entire bounded node or child
events for incremental lists. Keep unsubscribe functions for each listener; detaching
a parent listener does not necessarily remove separately attached child listeners.
DataSnapshot.val is untrusted dynamic data; parse it rather than casting to an interface.

RTDB queries support one ordering function with range/equality/limit constraints.
Use .indexOn for actual query fields and align rules with query bounds. RTDB is not
Firestore: there are no arbitrary compound query/index APIs. Store extra lookup paths
or choose a better data product when query requirements exceed this model.

## Presence workflow

1. Observe .info/connected for the current client's connection state.
2. Register and await onDisconnect cleanup before announcing online presence.
3. Use per-connection entries to handle multiple tabs/devices; aggregate presence
   rather than having each client overwrite a single boolean.
4. Record server timestamps for last-seen state and reconnect deliberately.

onDisconnect executes server-side when that connection ends and still depends on
authorization. Presence can lag; it is not a guaranteed indication that the user is
actively looking at the app. Firestore presence usually needs a separate RTDB bridge.
Verify abrupt termination, reconnect, two simultaneous sessions and denied writes.
