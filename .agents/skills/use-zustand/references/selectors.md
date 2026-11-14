# Selectors, Stable Outputs, and Derived State

Sources: [useShallow](https://zustand.docs.pmnd.rs/reference/hooks/use-shallow),
[Prevent rerenders](https://zustand.docs.pmnd.rs/learn/guides/prevent-rerenders-with-use-shallow),
[Generated selectors](https://zustand.docs.pmnd.rs/learn/guides/auto-generating-selectors).

Subscribe to the needed value/action instead of destructuring the entire store.
`useStore(s => s.count)` observes count; `useStore()` observes the whole snapshot.
getState in render is a nonreactive read, not an optimization substitute for a selector.

## v5 snapshot stability

The default comparison is Object.is. A selector that creates a fresh array/object/
function every read can trigger an infinite update loop, not just extra renders.
Changing the selector function identity is distinct from changing its output identity:
an inline `s => s.count` is fine. useCallback around a selector that still returns a
new object doesn't stabilize its result.

```tsx
import { useShallow } from 'zustand/react/shallow'

const { count, increment } = useCounter(
  useShallow((state) => ({ count: state.count, increment: state.increment })),
)
```

Alternatively use separate field selectors. useShallow returns the previous selected
reference when the new result is shallow-equal; it still executes the selector and
does not memoize expensive computation by inputs. If nested entries are recreated
on every call, shallow equality still fails. Select stable raw inputs and derive
outside the store hook with appropriate memoization, or use a suitable memoized selector.

Keep fallback values stable: an external EMPTY_ITEMS or NOOP constant avoids freshly
allocated `?? []` or `?? (() => {})` outputs. Ensure constants aren't later mutated.
Props-dependent selectors should tolerate the entity being removed before a child
unmounts; avoid unchecked dereferences of missing IDs.

## Derivation and optimization

Compute totals/status from canonical values rather than storing redundant fields
that every action must synchronize. Keep selectors pure; don't set state, fetch or
read nondeterministic mutable globals from them. Measure expensive derivations before
adding caches. Caches need correct inputs, ownership and invalidation.

Selecting an action gives a stable callable reference under ordinary updates. Reset/
replacement or middleware can change it; don't assume all methods survive full-state
replacement. React parent/context renders are separate from store-caused renders.

## Generated selectors

The guide's createSelectors is a copyable helper, not a Zustand export. It adds
`store.use.<key>()` hooks for keys present when it runs, with separate bound/vanilla
implementations. Generated accessors still obey the Rules of Hooks. They are not
plain getters for use in callbacks, and dynamically added keys won't appear automatically.
Prefer simple explicit selectors when generation adds little value; localize any
type assertions used by a generic helper and test preserved middleware APIs.
