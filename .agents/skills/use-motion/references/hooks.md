# Motion Hooks

Sources: [useAnimate](https://motion.dev/docs/react-use-animate),
[useAnimationFrame](https://motion.dev/docs/react-use-animation-frame),
[useDragControls](https://motion.dev/docs/react-use-drag-controls),
[useInView](https://motion.dev/docs/react-use-in-view),
[usePageInView](https://motion.dev/docs/react-use-page-in-view),
[useReducedMotion](https://motion.dev/docs/react-use-reduced-motion),
[useScroll](https://motion.dev/docs/react-use-scroll).

## `useAnimate`

```tsx
const [scope, animate] = useAnimate()

return <ul ref={scope}>...</ul>
```

- Returns a scope ref and an `animate` function scoped to that element.
- Selectors only match descendants of the scope.
- Can animate plain HTML/SVG elements, not only `motion` components.
- Supports sequences/timelines, motion values, independent transforms and
  animation controls.
- Animations created by this hook are cleaned up when the component unmounts.
- Import from `motion/react` (hybrid) or `motion/react-mini` (mini).

```tsx
useEffect(() => {
  const controls = animate([
    [scope.current, { opacity: 1 }],
    ["li", { x: 0 }],
  ])
  return () => controls.stop()
}, [])
```

Controls support `stop()`, `play()`, `pause()`, `complete()`, `time`, `speed`,
`then`/promise completion and sequence editing in the documented version. Verify
the installed types before using a control not shown in the docs.

## `useInView`

```tsx
const ref = useRef(null)
const isInView = useInView(ref, { once: true, amount: 0.4 })
```

Options: `root`, `margin`, `once`, `initial`, `amount`. It returns React state, so
use effects for side effects. See `scroll.md` for viewport animation behavior.

## `useDragControls`

```tsx
const controls = useDragControls()

<motion.div drag dragControls={controls} dragListener={false} />
```

Call `controls.start(event, { snapToCursor: true })` from a handle or another
element. Useful for sliders/scrubbers where the draggable element is not the
pointer target. See `gestures-drag.md`.

## `useAnimationFrame`

```tsx
useAnimationFrame((time, delta) => {
  // time: ms since first call; delta: ms since previous frame
})
```

Do not start frame loops during module evaluation. Pause by conditionally passing
an undefined callback where supported, or gate work with `usePageInView`.

## `usePageInView`

Returns `true` when the document is the active tab; defaults to `true` on the server
and first client render. Use it to pause videos, frame loops or expensive effects
when the page is hidden.

## `useReducedMotion`

Returns `true` when the device requests reduced motion and updates on changes.
Prefer `MotionConfig reducedMotion="user"` for automatic transform/layout
suppression; use this hook for bespoke alternatives. Avoid branching initial SSR
markup on it without a deterministic client boundary. See `accessibility.md`.

## Related hooks

- `useScroll` and `useTransform` are covered in `scroll.md` and
  `motion-values.md`.
- `useMotionValueEvent`, `useMotionTemplate`, `useSpring`, `useTime` and
  `useVelocity` are covered in `motion-values.md`.
- `usePresence`/`useIsPresent` are covered in `presence.md`.
- `useScopeMotion` is a newer scoped animation/listener utility; inspect installed
  exports/types before using it, and prefer established hooks when unsure.
