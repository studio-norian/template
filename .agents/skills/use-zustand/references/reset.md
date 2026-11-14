# Reset, Logout, and Store Disposal

Source: [How to reset](https://zustand.docs.pmnd.rs/learn/guides/how-to-reset-state),
[Persistence API](https://zustand.docs.pmnd.rs/reference/integrations/persisting-store-data#api).

The usual reset action reads store.getInitialState after initialization and passes
it to set. An external full reset can call
`store.setState(store.getInitialState(), true)` to restore the complete initial snapshot,
including actions and removal of extra keys. A merge reset preserves unspecified keys;
choose which behavior the contract requires.

getInitialState is not a live saved baseline and not a deep clone. Under persist,
the inspected implementation exposes the creator's defaults as the initial state,
not the most recently hydrated value. To implement “discard changes to last saved,”
keep an explicit accepted baseline or reconstruct from validated saved data.

## Data lifetime

Never mutate initial nested objects/collections; doing so corrupts future resets.
Fresh factory defaults are useful for independent instances. A keyed provider remount
creates another store, while reset changes the existing instance observed by current
subscribers. Decide which subscriptions and request handles should survive.

The guide shows a global Set of reset callbacks for multi-store resets. Use that
only within a defined application/test scope, unregister dynamic stores when disposed,
and avoid a server-global registry spanning requests. Iterating multiple resets is
not an atomic transaction to external subscribers.

## Persistence and pending operations

clearStorage deletes the stored key but leaves live state unchanged. Resetting live
state through persist may write defaults back to the key. Define the desired final
memory/storage state and sequence operations accordingly, accounting for async writes.
Changing persist's name without resetting/rehydrating can mix records from different users.

For logout/document close, invalidate pending async action results, hydration and
debounced writes so old data cannot repopulate the cleared store. Abort/cancel when
supported and guard completion by identity. Don't infer durable deletion from an API
typed void if the underlying storage engine performs asynchronous work; verify its
completion contract.

Dispose external subscriptions, timers, native/DOM event handlers, dynamic registry
entries and optional DevTools connections at the owning lifecycle boundary. Current
StoreApi has no general destroy method; use unsubscribe functions and owned cleanup.
Test reset after editing, reset during pending work, instance remount and reload.
