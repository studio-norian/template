# Immer Middleware and Draft Rules

Sources: [immer](https://zustand.docs.pmnd.rs/reference/middlewares/immer),
[Immer integration](https://zustand.docs.pmnd.rs/reference/integrations/immer-middleware),
[Nested updates](https://zustand.docs.pmnd.rs/learn/guides/updating-state#with-immer).

Import immer from zustand/middleware/immer and provide a compatible direct immer
dependency when the project chooses this pattern. It changes functional set updates
to accept Immer draft producers; the resulting store state remains immutable.

```ts
const usePreferences = create<Preferences>()(
  immer((set) => ({
    panel: { visible: true, width: 320 },
    resize: (width) => set((draft) => { draft.panel.width = width }),
  })),
)
```

This fragment assumes create/immer imports and a matching Preferences type. The
braced callback returns void; an accidental assignment-expression return can conflict
with draft mutation. Follow Immer's rule: mutate the draft or return a replacement,
not both. Do not leak drafts into async work or keep them after the producer finishes.

Immer can also be used explicitly via produce without middleware; don't double-wrap
producers unnecessarily. Keep devtools outside immer when composing, and apply to
the combined store rather than separately inside every slice.

## Identity and special objects

Draftable nested objects preserve structural sharing for unchanged branches. A
producer making no changes can yield the same snapshot; consumers should not rerender
solely because the action was called. Direct mutation outside the producer remains wrong.

Class instances need Immer's documented immerable marking when they should be drafted.
Otherwise a class may be mutated in place, leaving previous/current state equal and
subscribers unnotified. Map/Set support and any enabling configuration belong to the
installed Immer version; validate that setup before assuming collection draft mutation
works. DOM/native handles and other exotic objects usually need explicit ownership
outside serializable state, not an attempted deep draft.

When a subscription doesn't fire, compare the selected reference and check the actual
draftability rules. Verify sibling preservation and that past history/initial state
was not mutated. Prefer a simple spread for a trivial update if adding Immer would
introduce an unnecessary dependency.
