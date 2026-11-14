# redux, combine, and Flux-inspired State

Sources: [redux](https://zustand.docs.pmnd.rs/reference/middlewares/redux),
[combine](https://zustand.docs.pmnd.rs/reference/middlewares/combine),
[Flux practice](https://zustand.docs.pmnd.rs/learn/guides/flux-inspired-practice).

## Reducer/dispatch model

redux(reducer, initialState) builds a creator with dispatch in state and on the vanilla
API. Model actions as a discriminated union and keep the reducer pure. It receives
state/action and returns the next state; perform async/native/network effects outside
the reducer, then dispatch their result. Return current state for irrelevant actions
when the contract requires it rather than accidentally returning undefined.

Use devtools(redux(...)) when an action timeline is useful. Redux middleware here is
an optional Zustand adapter; it does not install Redux Toolkit, thunks or saga behavior.
A hand-written dispatch action is also possible, but the application owns its typing,
instrumentation and semantics.

## combine for inference

```ts
import { create } from 'zustand'
import { combine } from 'zustand/middleware'

const useCounter = create(combine({ count: 0 }, (set) => ({
  increment: () => set((s) => ({ count: s.count + 1 })),
})))
```

combine shallowly combines initial state and the additional creator's result. It
helps infer data/actions without manually declaring the whole state type and has no
store mutator. It is not the same as independently instantiated slices/stores. Despite
generic prose about arbitrary initial values, use its installed object constraints
and a meaningful object shape for this shallow-composition API.

The inner get/set typing focuses on initial data, while runtime state also contains
the added actions. `set({ count: 0 }, true)` can therefore remove increment despite
type inference appearing acceptable. Runtime Object.keys(get()) also includes actions.
Use merge updates or a complete final-state replacement, and test reset/rehydration.

## Flux conventions

Explicit actions, one source of truth and immutable updates improve traceability.
The official guide recommends one global store with colocated actions and slices
for modularity, while other guides demonstrate independent scoped stores. Choose
according to actual lifecycle/invariants; no provider is required for a basic bound
client store, and no reducer is required for ordinary Zustand actions.
