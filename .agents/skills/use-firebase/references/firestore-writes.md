# Firestore Writes, Transactions and Retry Semantics

Sources: [write data](https://firebase.google.com/docs/firestore/manage-data/add-data),
[transactions](https://firebase.google.com/docs/firestore/manage-data/transactions),
[delete data](https://firebase.google.com/docs/firestore/manage-data/delete-data).

## Choose the operation

| Operation | Contract |
| --- | --- |
| addDoc | New generated ID; repeating a request can create another record. |
| setDoc | Create/replace at a chosen ID; merge options preserve specified fields. |
| updateDoc | Existing document required; dotted paths update nested fields. |
| deleteDoc | Deletes that document, not nested collections or Storage objects. |
| writeBatch | Atomic writes without a read-dependent decision. |
| runTransaction | Atomic read-dependent update with possible automatic callback retries. |

Use serverTimestamp for server time, increment for atomic numeric updates and
arrayUnion/arrayRemove for their documented element semantics. Field deletion uses
deleteField in a supported write shape. Sending a partial nested object can replace
the map; use explicit field paths when preserving siblings is intended.

## Transactions

Perform reads before writes. The callback may run more than once: no emails, analytics,
UI state changes or non-idempotent external calls inside it. Return a result and
apply UI effects only after successful completion. Client transactions require online
coordination and can fail offline. Test contention, missing documents, permission
denial and invariant failures; do not treat an SDK retry as a duplicate user action.

Transactions/batches are limited by request size, writes, transforms and rules access
budgets. Read current limits rather than hardcoding a historical maximum. Large
migrations belong in a trusted bulk-write workflow with checkpoints, not a huge batch.

## UX and idempotency

Local latency compensation may emit a snapshot before a write is acknowledged.
Await the write for backend success; model pending/rejected state. If offline writes
must remain queued, avoid an indefinite blocking form with no queued indicator.

Avoid duplicating Firebase's local optimistic update with a second incompatible
Query optimistic record. For retried creates or callable workflows, use an operation
ID and backend deduplication where required. A stable document ID does not by itself
make arbitrary counters or multi-service side effects idempotent.

On success reconcile the accepted DTO and reset RHF's baseline deliberately; on
failure preserve the draft. See [integration](integration.md) and
[realtime/offline](realtime-offline.md) for subscription/cache ownership.
