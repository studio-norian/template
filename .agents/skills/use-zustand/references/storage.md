# Storage Adapters, Serialization, and Validation

Sources: [Persistence integration](https://zustand.docs.pmnd.rs/reference/integrations/persisting-store-data),
[persist reference](https://zustand.docs.pmnd.rs/reference/middlewares/persist),
[inspected source](https://github.com/pmndrs/zustand/blob/9fed2eb2f3af672da9f7bf694b996df3831fc207/src/middleware/persist.ts).

## Two distinct interfaces

| Interface | getItem / setItem values |
| --- | --- |
| StateStorage | Serialized string or null; reads can be PromiseLike. |
| PersistStorage<S> | Parsed StorageValue<S> envelope (`{ state, version? }`) or null; can be asynchronous. |

Both also implement removeItem(name). createJSONStorage(() => stringStorage, options)
adapts StateStorage into PersistStorage using JSON.parse/stringify with optional
reviver/replacer. Pass the returned adapter to persist's storage option, not an
unwrapped function. Some integration guide type labels are stale; use installed types.

Avoid double JSON encoding. A string adapter stores/returns the supplied string
unchanged except transport encoding such as URLSearchParams. A direct PersistStorage
handles the envelope itself. Missing data returns null, not JSON.parse(''), which throws.

## Storage availability discrepancy

The current API prose calls createJSONStorage's getter lazy. The inspected source
calls getStorage immediately in try/catch and returns undefined if access fails.
Do not assume the callback defers access until mount. Inspect the installed version,
initialize client-only adapters at the correct lifecycle, and coordinate skipHydration.
Passing a callback prevents an unguarded direct global access outside the helper,
but it does not by itself guarantee identical server/client content.

## Validation and rich values

JSON parsing checks syntax, not shape. Validate deserialized envelopes/data at an
appropriate boundary, including same-version data. Zod is the selected validator in
this project. Avoid a blind cast that allows persisted values to replace
action functions or required nested defaults. Keep failure policy explicit.

JSON omits functions/undefined fields, cannot directly serialize bigint/cycles, turns
Date into text, and does not preserve Map/Set. Convert Maps to entry arrays and Sets
to arrays, then reconstruct validated instances. A replacer sees values after toJSON
in relevant cases, so a Date may already be a string. Tags/revivers or an existing
serialization library can encode rich values, but both directions must agree.

## Custom/native adapters

Adapt the selected storage engine's get/set/remove operations with correct null,
promise and failure behavior. Don't assume a Zustand action's resolved promise means
an asynchronous disk write has completed: actions often discard set's return, and
adapter return propagation differs by version/API. If durability is a requirement,
design and verify an explicit awaited save/flush operation.

Browser localStorage is synchronous and can fail due to quotas or access restrictions;
rapid large writes can block UI. Debounce/batch only with a defined flush/disposal
policy. partialize doesn't throttle writes. For Tauri, a native store/plugin is a
separate dependency/capability choice: load use-tauri2 and verify native read/write,
restart, ordering and error behavior. Do not assume localStorage syncs across windows.
