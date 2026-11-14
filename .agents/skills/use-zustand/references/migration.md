# Versions, Migration, and Historical APIs

Sources: [v5 migration](https://zustand.docs.pmnd.rs/reference/migrations/migrating-to-v5),
[v4 migration](https://zustand.docs.pmnd.rs/reference/migrations/migrating-to-v4),
[Old context API](https://zustand.docs.pmnd.rs/reference/previous-versions/zustand-v3-create-context),
[Pre-React-18 batching](https://zustand.docs.pmnd.rs/learn/guides/event-handler-in-pre-react-18).

Inspect the installed version/imports/peers first. The consulted docs target v5, and
the inspected main-branch package identifies 5.1.0; a repository version is not proof
of the installed or latest published version. Upgrade under project dependency rules,
not merely because an example uses a new API.

## v4→v5

The guide recommends first updating to a recent v4 and addressing deprecations.

1. Replace default imports with named exports and remove deprecated APIs.
2. Confirm React 18+ and TypeScript 4.5+; review package exports/build targets after
   removal of ES5, UMD and SystemJS support.
3. Remove equality arguments from create/useStore consumers. Choose useShallow or
   zustand/traditional custom-equality APIs with use-sync-external-store installed.
4. Stabilize selector outputs: newly allocated tuples, objects or fallback callbacks
   can now cause loops. Memoizing the selector function alone doesn't fix this.
5. For setState(..., true), supply the complete state including methods. Review
   dynamic replace flags and generic wrappers against the new overloads.
6. Persist no longer writes initial state on creation (also changed in v4.5.5).
   Trigger an intentional update if initial persistence is required.
7. Replace zustand/context with React context plus a vanilla store and useStore.

Retest selectors, reset/action availability, persistence contents, hydration and
optional middleware APIs. Avoid upgrading unrelated state/query/form packages unless
compatibility requires it.

## v3→v4 type migration

The historical v4 guide primarily covers type changes:

- create<T, ...>(...)→create<T>()(...), or infer through combine/redux.
- StateCreator now tracks incoming/outgoing mutators; update slices/custom middleware.
- PartialState simplifies to PartialState<T>; review exactOptionalPropertyTypes rather
  than assuming assigning undefined is equivalent to omitting a field.
- useStore generics use the store API rather than only the state; prefer inference.
- UseBoundStore<T>→UseBoundStore<StoreApi<T>> and preserve augmented APIs.
- Old UseContextStore can be obtained from typeof context.useStore; historical
  createContext generic changes do not make that removed API valid in v5.
- Remove unnecessary explicit generics for combine/devtools/subscribeWithSelector/
  persist, annotate redux action unions, and align partialize output with reality.

zustand/context appeared in v3.5, was deprecated in v4 and removed in v5. It is not
React.createContext, which remains the recommended primitive for scoped stores.

## Old batching guide

The pre-React-18 guide wraps non-React callbacks with unstable_batchedUpdates to avoid
synchronous-render edge cases. It is historical, not a blanket requirement for this
React 19 starter or v5's minimum supported React. React batching still doesn't make
multiple external-store updates one atomic transaction to subscribers.
