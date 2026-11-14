# Slices and Cross-slice Invariants

Sources: [Slices pattern](https://zustand.docs.pmnd.rs/learn/guides/slices-pattern),
[Typed slices](https://zustand.docs.pmnd.rs/learn/guides/advanced-typescript#slices-pattern).

Slices are state-creator fragments combined into one store, not independent running
stores with separate subscriptions. Each receives the same set/get/api. Spread their
returned objects once at the combined creator. Keep names distinct: later spreads
silently overwrite earlier fields or actions with the same key.

```ts
type CountSlice = { count: number; increment: () => void }
type LabelSlice = { label: string }
type AppState = CountSlice & LabelSlice

const createCountSlice: StateCreator<AppState, [], [], CountSlice> = (set) => ({
  count: 0,
  increment: () => set((s) => ({ count: s.count + 1 })),
})
const createLabelSlice: StateCreator<AppState, [], [], LabelSlice> = () => ({
  label: 'Counter',
})
const useAppStore = create<AppState>()((...args) => ({
  ...createCountSlice(...args),
  ...createLabelSlice(...args),
}))
```

This fragment requires create and type StateCreator imports from Zustand. It has
no middleware; adjust the mutator list to match the actual combined stack rather
than copying empty tuples into a middleware-dependent slice.

## Composition rules

- Apply middleware to the combined store, not independently inside each slice.
- get() sees the combined state after initialization; cross-slice actions can call
  other actions, but must not read the uninitialized store while building the slice.
- For a shared invariant, update both slice fields in a single set when atomicity
  matters. The guide's sequential action composition isn't a transaction.
- Preserve the complete store type as StateCreator's first parameter and the slice's
  returned shape as its fourth. See [TypeScript](typescript.md).
- Decide persistence/reset boundaries at the complete store: partialize selects data,
  and migration/merge must preserve actions and defaults across slices.

Use slices when a cohesive store grows difficult to navigate. Use distinct vanilla
instances when data needs separate lifetimes, not merely to split files. Test a
cross-slice transition and slice action availability after reset/rehydration.
