# Persistence Hydration Lifecycle

Sources: [Hydration and asynchronous storage](https://zustand.docs.pmnd.rs/reference/integrations/persisting-store-data#hydration-and-asynchronous-storages),
[persist](https://zustand.docs.pmnd.rs/reference/middlewares/persist).

Persistence hydration reads storage and merges into a store. React hydration attaches
React to prerendered HTML. These are different processes which must be coordinated
when persisted values affect initial UI.

## Synchronous and asynchronous restoration

With synchronous storage such as localStorage, restoration can complete during store
creation. AsyncStorage/IndexedDB/native adapters resolve later, so initial consumers
see defaults until hydration finishes. Don't interpret default “no record” as proof
the user has no saved record while restoration is pending.

skipHydration:true provides deterministic initial state and allows a client effect or
startup service to call rehydrate when ready. Arbitrary setTimeout delays in examples
simulate timing; production readiness should follow real lifecycle/events.

hasHydrated is a snapshot getter, not reactive UI. A hook may subscribe to onHydrate
and onFinishHydration, initialize/check hasHydrated after registering, and clean up
both listeners. Alternatively maintain an explicit readiness field via the hydration
callback. Exclude transient readiness/error flags from persisted data.

## Failure and ordering

Use onRehydrateStorage's returned callback to receive completion state or error.
Hydration failure can leave hasHydrated false and may not emit onFinishHydration.
Provide a deliberate failed/continue-with-defaults/retry state rather than an endless
loading indicator. In the inspected implementation, errors from the hydration chain
are reported to the callback and can be consumed there; a resolved rehydrate promise
alone does not prove successful data restoration. Check installed behavior.

Guard these workflows:

- A user edits before async restore finishes: decide whether to defer edits, preserve
  local changes in merge or explicitly apply persisted data first.
- Multiple rehydrate calls overlap: newer source has cancellation/version protection;
  verify installed support and don't use that as protection for arbitrary app requests.
- User/document changes while reading: key changes alone don't isolate old in-flight
  work. Prefer correctly scoped instances or an explicit identity/epoch policy.
- Reset/logout during hydration: invalidate stale reads/results and pending writes.
  Newer clearStorage invalidates pending hydration, but this is version-sensitive.

## External changes

Cross-tab localStorage changes do not automatically rehydrate another store. Add a
key-filtered storage listener if required and remove it on disposal. The originating
window doesn't receive its own storage event; distinguish local updates from remote
notifications. Native windows have their own event/storage semantics.

Test empty storage, existing data, migration, malformed data, delayed read, failed
read/write and reload relevant to the feature. For SSR/static export ensure first
client render matches the prerendered snapshot; see [SSR](ssr.md).
