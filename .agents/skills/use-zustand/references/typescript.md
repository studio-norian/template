# TypeScript, StateCreator, and Mutators

Sources: [Beginner TypeScript](https://zustand.docs.pmnd.rs/learn/guides/beginner-typescript),
[Advanced TypeScript](https://zustand.docs.pmnd.rs/learn/guides/advanced-typescript).

Use create<State & Actions>()(creator) or createStore<State & Actions>()(creator)
when explicitly annotating state. Currying lets TypeScript infer middleware types
after specifying the state type; the state generic's variance otherwise limits
inference. combine/redux create the state shape and can infer it without currying.
Do not copy extra generics merely to silence an inference failure.

| Type | Purpose |
| --- | --- |
| StoreApi<T> | Vanilla get/set/initial/subscribe contract. |
| UseBoundStore<StoreApi<T>> | React hook bound to an API; retain middleware-augmented API where present. |
| ExtractState<typeof store> | Recover the full state/actions type from a store. |
| StateCreator<T, Mis, Mos, U> | Full state, incoming/outgoing mutators, returned state/slice. |
| Mutate<StoreApi<T>, Mutators> | API after middleware transformations. |
| StoreMutators / StoreMutatorIdentifier | Extension protocol for custom middleware. |

Infer a factory's store with ReturnType<typeof createStoreFactory>. A context containing
the vanilla API differs from the state value. Keep selection generic so hooks return
the selected type. Give empty arrays/collections and nullable fields meaningful types
instead of allowing never[] or an excessively narrow null/literal inference.

## Middleware typing

Compose middleware directly within create where possible for contextual inference.
The documented recommendation is devtools outermost/last applied, e.g.
devtools(immer(creator)), because its setState action-name typing can be lost through
other wrappers. A generic helper combining middleware needs correct higher-kinded
mutator propagation, not an `as any` around the whole store.

| Middleware | Mutator |
| --- | --- |
| devtools | ['zustand/devtools', never] |
| persist | ['zustand/persist', PersistedState] |
| immer | ['zustand/immer', never] |
| subscribeWithSelector | ['zustand/subscribeWithSelector', never] |
| redux | ['zustand/redux', Action] |
| combine | None; combines state but does not mutate API. |

PersistedState should match partialize's return type. Some older guide prose describes
it as Partial<State> by default; current reference/source types default it to State.
Inspect installed declarations instead of forcing a historical generic into a new stack.

## Soundness and custom middleware

get is typed as ready state but returns undefined during construction; do not call
it then. combine types its inner get/set with the initial data subset while runtime
state also includes added actions. Full replacement of only that subset can delete
actions, and Object.keys(get()) can include more than the inferred data keys.

For custom middleware distinguish a wrapper preserving API from one adding/changing
API members. Forward set/get/api and overloads, and declare the corresponding mutator
for API changes using the official recipes. Test external setState as well as action
set: a wrapper changing only the callback is not necessarily applied to external APIs.

v5 setState has separate merge/replace overloads. Prefer explicit branches for a
dynamic replace flag; the source's Parameters<typeof store.setState> tuple assertion
is a compatibility workaround, not runtime proof that replacement includes all fields.
Types don't validate stored or remote data; use a runtime boundary contract separately.
