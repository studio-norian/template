# Reorder

Source: [Reorder](https://motion.dev/docs/react-reorder).

## Basic list

```tsx
import { Reorder } from "motion/react"

const [items, setItems] = useState([0, 1, 2, 3])

<Reorder.Group values={items} onReorder={setItems}>
  {items.map((item) => (
    <Reorder.Item key={item} value={item}>
      {item}
    </Reorder.Item>
  ))}
</Reorder.Group>
```

- `Reorder.Group` renders `<ul>` by default (`as` changes it).
- `values` is the ordered array; `onReorder` must update the state.
- `Reorder.Item` renders `<li>` by default and accepts all motion props.
- `value` must be unique/stable and match an entry in `values`.
- Use stable keys; do not use array index as identity.

## Axis

- Automatic: row → `"x"`, column → `"y"`, grid/wrapped → `"xy"`.
- Override with `axis="x" | "y" | "xy"`.

## Drag handles

By default the whole item is draggable. For a handle:

```tsx
const controls = useDragControls()

<Reorder.Item
  value={value}
  dragListener={false}
  dragControls={controls}
>
  <div onPointerDown={(event) => controls.start(event)} />
</Reorder.Item>
```

## Exit animations

Wrap the items in `AnimatePresence` and give each item a stable key:

```tsx
<AnimatePresence>
  {items.map((item) => (
    <Reorder.Item
      key={item.id}
      value={item}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    />
  ))}
</AnimatePresence>
```

## Auto-scroll and stacking

- A `Reorder.Group` inside a scrollable container auto-scrolls near the edges.
- The dragged item receives a `z-index`, but z-index only applies when the item's
  `position` is not `static` (set `relative`/`absolute`).

## Keyboard

Reorder is keyboard accessible:

| Key | Focused item | Grabbed item |
| --- | --- | --- |
| Arrow keys | move focus | move item one place |
| Home / End | first / last | move to start / end |
| Space | grab | drop |
| Escape | nothing | drop and restore prior order |
| Enter | nothing | nothing |

`whileDrag` applies to keyboard grabbing too, but drag callbacks (`onDragStart`,
`onDrag`, `onDragEnd`) do not fire for keyboard reordering.

## Verification

- Reorder with pointer and keyboard.
- Check that the persisted/domain order updates with `onReorder`, not only visual
  transforms.
- Verify exit animations, scrolling near edges and focus visibility.
- If items contain buttons/links, ensure drag does not swallow activation
  unexpectedly; use a handle where needed.
