# Zustand Reference Index

Load only relevant topics. Check installed versions; v5 selection/equality semantics
and middleware behavior differ from historical snippets.

| Reference | Read when |
| --- | --- |
| [Fundamentals](fundamentals.md) | Choosing Zustand, package entry points, first store and state ownership. |
| [Store APIs](stores.md) | create/createStore, getState/getInitialState, setState and replacement. |
| [Immutable updates](immutable.md) | Nested objects, arrays, Map/Set and identity preservation. |
| [Selectors and derived state](selectors.md) | Stable v5 snapshots, useShallow, derived values and generated hooks. |
| [Equality APIs](equality.md) | shallow, traditional hooks and custom equality. |
| [Subscriptions](subscriptions.md) | subscribeWithSelector, non-React consumers, transient updates and cleanup. |
| [Scoped and dynamic stores](scoped-stores.md) | Context, initialization from props, per-tab stores and dependency injection. |
| [Actions and async work](actions.md) | Colocated/external actions, promises, race handling and multiple updates. |
| [Slices](slices.md) | Modularizing one store and cross-slice transitions. |
| [TypeScript](typescript.md) | Inference, ExtractState, StateCreator, mutators and custom middleware. |
| [Middleware composition](middleware.md) | Selecting/composing middleware and preserving store APIs. |
| [Persistence](persist.md) | persist options, partialize, version/migrate/merge and API controls. |
| [Hydration lifecycle](hydration.md) | Sync/async storage, readiness, manual hydration and race/error handling. |
| [Storage adapters](storage.md) | StateStorage/PersistStorage, serialization, validation and native storage. |
| [DevTools](devtools.md) | Action names, connections, filtering, debugging and cleanup. |
| [Immer](immer.md) | Draft updates, class/collection pitfalls and middleware integration. |
| [Reducers and combine](reducers.md) | redux, dispatch, combine inference and Flux patterns. |
| [Reset and lifecycle](reset.md) | Initial snapshots, logout, multi-store reset and disposal. |
| [SSR, Next.js and Tauri](ssr.md) | Request isolation, hydration parity, routing and static deployment. |
| [URL state](url.md) | Hash/query storage, history, validation and navigation synchronization. |
| [Testing and troubleshooting](testing.md) | Store/UI tests, isolation, async/persistence failures and diagnosis. |
| [Migration](migration.md) | v3→v4→v5, removed APIs and pre-React-18 guidance. |
| [Ecosystem](ecosystem.md) | Community adapters, forms, query state, multi-window and integration selection. |
| [Tutorial and history](tutorial.md) | Tic-tac-toe learning path, derived state and application undo/time travel. |
| [Sources and coverage](sources.md) | Official page inventory, attribution, discrepancies and maintenance. |
