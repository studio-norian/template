# Gestures and Drag

Sources: [Gestures](https://motion.dev/docs/react-gestures),
[Hover](https://motion.dev/docs/react-hover-animation),
[Drag](https://motion.dev/docs/react-drag),
[Motion component props](https://motion.dev/docs/react-motion-component).

## Gesture animation props

| Prop | Active while |
| --- | --- |
| `whileHover` | Pointer hovers over the component. |
| `whileTap` | Primary pointer presses down and releases inside. |
| `whileFocus` | Focus matches `:focus-visible` semantics. |
| `whileDrag` | A drag gesture is active. |
| `whileInView` | Element is in the configured viewport. |
| `whilePinch` | A pinch gesture is active (requires pinch features). |

These can be targets or variant labels and flow through variant descendants.

```tsx
<motion.button
  whileHover={{ scale: 1.04 }}
  whileTap={{ scale: 0.97 }}
  whileFocus={{ outline: "2px solid var(--mantine-color-blue-6)" }}
/>
```

## Hover

- `onHoverStart(event)` / `onHoverEnd(event)`.
- Motion filters touch-emulated hover to avoid stuck states; still design for
  touch devices without relying on hover for essential actions.
- Prefer semantic interactive elements and visible focus states.

## Tap

- `onTapStart`, `onTap`, `onTapCancel`.
- `tap={{ count: 2 }}` for double tap; `countTimeout` is the max gap (default `0.3s`).
- `tap={{ hold: 0.5 }}` for long press; `repeat` fires while held after `hold`.
- Elements with tap gestures are keyboard accessible: `Enter` triggers tap
  start/release; losing focus cancels.
- If a tappable element is inside a draggable parent, moving more than ~3px cancels
  the tap.

```tsx
<motion.button
  tap={{ hold: 0.4, repeat: 0.1 }}
  whileTap={{ scale: 0.96 }}
  onTap={(event) => {
    if (event.type !== "pointerup") increment()
  }}
/>
```

## Pan

`onPan`, `onPanStart`, `onPanEnd` receive the pointer event and `info` with
`point`, `delta`, `offset` and `velocity`. For touch panning, set `touch-action` on
the element so the browser does not scroll instead of panning.

## Drag

```tsx
<motion.div drag dragConstraints={{ left: 0, right: 300 }} />
```

Key props:

- `drag`: `true`, `"x"` or `"y"`.
- `dragConstraints`: pixel object or a ref to another element's bounding box.
- `dragElastic`: `0` (none) to `1` (full); default `0.5`; can be per-edge.
- `dragMomentum`: default `true`; set `false` to stop inertia on release.
- `dragSnapToOrigin`: animate back to origin on release.
- `dragDirectionLock` and `onDirectionLock(axis)`.
- `dragTransition`: inertia options (`power`, `timeConstant`, `modifyTarget`,
  bounds, bounce).
- `dragListener={false}` plus `dragControls` for a separate handle.
- `whileDrag` for a lift state.
- `onDragStart`, `onDrag`, `onDragEnd` receive `info` with point/delta/offset/velocity.

### Drag controls

```tsx
const controls = useDragControls()

<div onPointerDown={(event) => controls.start(event, { snapToCursor: true })} />

<motion.div drag dragControls={controls} dragListener={false} />
```

### Coordinate spaces

Dragging inside a CSS-transformed parent moves the wrong distance. Use
`MotionConfig` with `correctParentTransform(ref)` for parent transforms, or
`transformViewBoxPoint(ref)` for an SVG `viewBox` mismatch. See `configuration.md`.

### Browser drag behavior

Motion sets `draggable="false"` on the animated element, but child `<img>` elements
may still show a browser ghost image. Add `draggable={false}` to those images.

## Pinch

Pinch is not in the default `motion` bundle. Load `pinchFeatures` through
`LazyMotion` and use `pinch={{ scale: { min, max }, rotate: { snap } }}` and
`whilePinch`. See `configuration.md`.

## Event propagation

- Use `-Capture` handlers (`onPointerDownCapture`) to stop a child event before a
  parent gesture starts.
- Motion gesture handlers are deferred, so `e.stopPropagation()` inside
  `onTapStart` is too late. Use `propagate={{ tap: false }}` for a child motion
  component when only tap propagation should be blocked.
- SVG `filter` elements have no physical presence and do not receive gestures;
  put gestures on the parent SVG and animate filters with variants.

## Accessibility

- Do not make drag the only way to perform an action; provide buttons or keyboard
  alternatives.
- `Reorder` supports keyboard reordering; see `reorder.md`.
- Keep focus visible and do not animate `outline` in a way that hides it.
- Respect reduced motion for drag lift/tilt effects; see `accessibility.md`.
