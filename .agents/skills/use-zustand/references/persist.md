# Persistence Options and Runtime Controls

Sources: [persist](https://zustand.docs.pmnd.rs/reference/middlewares/persist),
[Persisting store data](https://zustand.docs.pmnd.rs/reference/integrations/persisting-store-data).

persist wraps a creator to save selected state and restore it from storage. Define
the persisted data contract separately from actions, request flags, transient errors
and hydration status. The storage envelope is `{ state: PersistedState, version? }`.
The sole required option is a unique name identifying the storage key.

| Option | Contract |
| --- | --- |
| name | Unique key; scope by user/document where required. |
| storage | PersistStorage adapter; default JSON localStorage when available. |
| partialize | Select/transform fields for writing; defaults to identity. |
| version | Data-schema version, default 0; different stored versions require migration to use them. |
| migrate | Receives unknown stored state and old version; returns compatible state, possibly asynchronously. |
| merge | Combines restored/current state; default is shallow current-then-persisted merge. |
| onRehydrateStorage | Before-hydration callback optionally returning an after/error callback. |
| skipHydration | Suppress automatic initial hydration; explicitly call rehydrate later. |

## Data evolution

Use an allowlist partialize to make the serialized contract visible. It filters saved
data; it does not automatically debounce writes or prevent writes when only excluded
fields change. Avoid persisting methods, subscriptions and runtime-only handles.

Version increments accompany incompatible serialized shape changes. migrate must
recognize supported old versions, transform them and validate the result. It is not
called for every same-version read, so migration alone is not runtime validation.
Choose an explicit fallback/error policy for malformed, unknown-future or incompatible
data. Type assertions cannot repair the stored payload.

Default merge can replace an entire nested object with an older partial one, losing
new default fields. Define a domain-specific nested merge preserving current actions
and intentional deletion/null/array semantics; an indiscriminate deep merge is not
always the correct policy. Inspect stored field names so they cannot accidentally
overwrite actions under a loose generic merge.

## store.persist API

| Method | Use |
| --- | --- |
| getOptions() | Read current options. |
| setOptions(partial) | Merge option changes; switching name/storage doesn't automatically load the new state. |
| rehydrate() | Trigger restoration; handle the documented callback/error lifecycle. |
| hasHydrated() | Nonreactive readiness getter. |
| onHydrate(listener) | Observe start; returns unsubscribe. |
| onFinishHydration(listener) | Observe successful finish; returns unsubscribe. |
| clearStorage() | Remove this persisted key; not a reset of live memory. |

Persist API availability can depend on a usable storage adapter in installed versions;
do not assume a server-created store with no storage exposes all runtime helpers.
Use [hydration](hydration.md) for lifecycle and [storage](storage.md) for interfaces.

Since v4.5.5/v5, creation alone no longer writes the initial state into storage. If
the contract requires initial persistence, perform an explicit post-creation update.
Reset can itself write default data back; clearing a key and resetting memory must
be sequenced deliberately. Check both persisted contents and live state after logout.
