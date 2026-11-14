# External Subscriptions and subscribeWithSelector

Sources: [createStore](https://zustand.docs.pmnd.rs/reference/apis/create-store),
[subscribeWithSelector](https://zustand.docs.pmnd.rs/reference/middlewares/subscribe-with-selector).

Vanilla subscribe(listener) receives next and previous full state synchronously after
updates and returns an unsubscribe function. It does not fire immediately on registration.
Read getState for an initial external render, then subscribe for subsequent changes.
React UI should normally use useStore rather than manually mirroring state into useState.

subscribeWithSelector wraps a state creator and augments subscribe:

```ts
const unsubscribe = store.subscribe(
  (state) => state.position,
  (position, previousPosition) => renderPosition(position, previousPosition),
  { equalityFn: Object.is, fireImmediately: true },
)
```

This fragment requires a store created with the middleware and a caller-provided
renderPosition. The initial callback receives the current slice as both arguments.
The original full-state overload remains available. Object.is is the default equality;
use a deliberate shallow/domain comparator for composite selected values.

## Lifetime and feedback

- Return unsubscribe from a React effect, or invoke it when the owning service/document
  is disposed. Remove native/DOM listeners and timers alongside store listeners.
- Don't register during render. Strict Mode can mount/clean up effects more than once;
  initialization and cleanup must tolerate that lifecycle.
- A listener that writes the store can recursively notify other listeners. Avoid
  circular synchronization; derive values in selectors or update invariants in one action.
- Multiple set calls produce multiple external transitions even if React batches UI.
  Keep dependent fields in one set when intermediate states must not be observed.

## High-frequency/transient consumers

For a canvas, pointer-driven DOM or native bridge, a subscription can update a ref or
external target without a React render per event. Initialize it from the snapshot,
schedule/coalesce expensive work as appropriate, and clean up. Don't let both React
and an imperative subscriber independently own the same DOM property.

Cross-tab/window synchronization is not automatic. Persist writes storage, and a
storage event listener or explicit channel must coordinate other instances. Filter
keys/origins and prevent feedback according to the actual transport. See
[hydration](hydration.md), [storage](storage.md) and [ecosystem](ecosystem.md).
