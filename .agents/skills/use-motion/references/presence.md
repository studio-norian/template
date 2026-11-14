# AnimatePresence and Exit Animations

Source: [AnimatePresence](https://motion.dev/docs/react-animate-presence).

## Basic pattern

```tsx
<AnimatePresence>
  {show && <motion.div key="dialog" exit={{ opacity: 0 }} />}
</AnimatePresence>
```

`AnimatePresence` detects **direct children** removed from React and keeps them
mounted while `exit` runs. Every direct child needs a stable unique `key`.

```tsx
<AnimatePresence>
  {items.map((item) => (
    <motion.li key={item.id} layout exit={{ opacity: 0 }} />
  ))}
</AnimatePresence>
```

- The conditional must be inside `AnimatePresence`; if the boundary itself unmounts,
  it cannot run exit animations.
- Changing a key creates a new child and can animate a slideshow.
- `exit` can be an object or variant label.
- Nested motion children can define their own exit animations.

## Presence state and data

- `useIsPresent()`: whether the component is still present.
- `usePresence()`: returns `[isPresent, safeToRemove]` for manual exit completion.
- `usePresenceData()`: reads the `custom` value from `AnimatePresence` in an exiting
  child.
- `custom` passes data that is unavailable after removal.
- `onExitComplete` runs when all exiting nodes finish.
- `propagate` lets a nested `AnimatePresence` run child exit animations when the
  nested boundary is removed by a parent.

```tsx
const [isPresent, safeToRemove] = usePresence()

useEffect(() => {
  if (!isPresent) {
    const timeout = setTimeout(safeToRemove, 300)
    return () => clearTimeout(timeout)
  }
}, [isPresent, safeToRemove])
```

## Modes

| `mode` | Behavior |
| --- | --- |
| `"sync"` (default) | Entering and exiting children animate simultaneously. |
| `"wait"` | Entering children wait for exiting children; only one child at a time. |
| `"popLayout"` | Exiting children are popped out of layout; pairs well with `layout`. |

`popLayout` uses `position: absolute`; a custom immediate child must forward its
ref to the DOM node that should be popped. Ensure the animating parent has a
non-static `position`. Wrap groups in `LayoutGroup` when other siblings must react
to layout changes.

## Initial animation

`<AnimatePresence initial={false}>` disables initial animations on children present
at first render. This is useful for deterministic hydration.

## Common failures

- Exit doesn't run: missing/duplicated `key`, boundary inside the conditional, or
  an immediate child is not a motion component/ref-forwarding component.
- Layout + exit conflict: use `LayoutGroup` and ensure the parent has a position.
- Exiting content not updating: props can't change after removal; pass `custom`
  data through `AnimatePresence`.
- Unmounting the boundary: keep `AnimatePresence` mounted and conditionally render
  its children.
- `mode="wait"` with multiple children: it supports one child at a time.
- Strict Mode/LazyMotion interactions: check `troubleshooting.md`.
