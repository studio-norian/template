# Immutable Updates and Collections

Sources: [Updating state](https://zustand.docs.pmnd.rs/learn/guides/updating-state),
[Merging](https://zustand.docs.pmnd.rs/learn/guides/immutable-state-and-merging),
[Map/Set](https://zustand.docs.pmnd.rs/learn/guides/maps-and-sets-usage).

set merges only the root level. Copy every changed nested level, retaining untouched
branches by reference. Example action body for updating one preference:

```ts
set((state) => ({
  preferences: { ...state.preferences, theme: nextTheme },
}))
```

Directly assigning state.preferences.theme changes an old snapshot and can prevent
selectors/subscribers from detecting the update. Deep-cloning the entire store on
every write is unnecessary and invalidates unrelated references. Prefer a flatter
model where it improves access and update clarity.

## Arrays

Use map/filter/slice/concat/spread and compatible nonmutating toSorted/toSpliced/
toReversed methods. Do not mutate stored arrays with push/splice/sort/reverse. Copying
an array still shares its object elements: replace the changed element too. Normalize
entities by ID when repeated cross-list updates warrant it; define deletion/order
semantics rather than maintaining divergent copies of the same entity.

## Map and Set

Create new instances for updates:

```ts
set((state) => ({ selected: new Set(state.selected).add(id) }))
set((state) => ({ users: new Map(state.users).set(user.id, user) }))
```

For deletion, copy first, delete on the copy, then return it. Map values can themselves
be mutable objects, so copy edited values as well. Use explicit generics such as
new Set<string>() and new Map<string, User>() for empty collections. Clearing with
a new empty collection is observable; mutating the original isn't reliably detected.
JSON persistence needs explicit serialization/reconstruction; see [storage](storage.md).

## Helpers

Immer can express immutable nested updates with draft mutation syntax; optics-ts
and Ramda offer functional alternatives in the guide. They are optional separate
dependencies, not required by Zustand. Reuse existing project helpers or simple
spread updates before adding a library. Follow [Immer](immer.md) if that adapter is used.

Verify the changed value, retained siblings, unaffected branch identities and relevant
consumer update. A root object change alone does not fix a selector pointing at an
already-mutated nested reference.
