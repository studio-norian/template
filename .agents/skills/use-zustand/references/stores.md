# create, createStore, and StoreApi

Sources: [create](https://zustand.docs.pmnd.rs/reference/apis/create),
[createStore](https://zustand.docs.pmnd.rs/reference/apis/create-store),
[useStore](https://zustand.docs.pmnd.rs/reference/hooks/use-store).

create(stateCreator) returns a bound React hook with API methods attached.
createStore(stateCreator) returns the vanilla API; connect it to React using
useStore(store, selector). The creator receives set, get and the API object. Build
initial state from explicit inputs; do not call get/set/getInitialState synchronously
while constructing it. Before initialization completes, the state is not ready despite
the permissive TypeScript signature. Call them later inside actions.

| API | Semantics |
| --- | --- |
| getState() | Current snapshot; not a React subscription and not a clone. |
| getInitialState() | Creation baseline; middleware may define its hydration semantics. |
| setState(partialOrUpdater, replace?) | Synchronous state update with one-level merge by default for objects. |
| subscribe(listener) | Synchronous notifications with next/previous state; returns unsubscribe. |
| boundHook(selector) / useStore(api, selector) | Reactive selected state; v5 requires stable snapshot output. |

The updater receives the latest state. Calls are not React useState queues: a later
getState sees an earlier setState immediately. React can batch rendered updates while
external subscribers still observe each store transition. Use one update when fields
must change atomically.

## Merge versus replace

`set({ count: 1 })` preserves other top-level fields, including actions. Nested values
are replaced as a whole; copy siblings explicitly. `set(fullState, true)` replaces
everything, so omitting methods removes them. v5 types require complete state for
replace:true. Primitive/null next states use replacement by default in the current
vanilla implementation; explicitly preserve intended semantics in generic wrappers.

For an array/tuple used as the entire root state, replace:true preserves its array
shape rather than shallow-merging numeric properties into an object. Typical stores
use an object root containing arrays and actions instead.

Returning the existing state object from an updater avoids a vanilla notification
through Object.is. Returning a newly allocated partial object can notify even if a
field's value is unchanged. Middleware may still perform work, such as persistence,
around set calls; don't assume a no-op value always means zero side effects.

Do not mutate getState/getInitialState results. Don't construct a store on every
component render or call set during render. Use stable module/factory/provider ownership
according to the lifetime. See [scoped stores](scoped-stores.md) and [SSR](ssr.md).
