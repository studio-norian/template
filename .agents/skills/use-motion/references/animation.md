# React Animation, Keyframes and Variants

Sources: [React animation](https://motion.dev/docs/react-animation),
[Motion component props](https://motion.dev/docs/react-motion-component).

## Enter and update animations

```tsx
<motion.article
  initial={{ opacity: 0, y: 12 }}
  animate={{ opacity: 1, y: 0 }}
/>
```

When `animate` values change, Motion transitions to the new target. `initial={false}`
disables the enter animation and renders the `animate` values immediately.

## Keyframes

Any animation prop can accept an array to animate through a sequence:

```tsx
<motion.div animate={{ x: [0, 100, 0] }} />
```

- `null` is a wildcard: it uses the current value, or the previous keyframe.
- `transition.times` positions each keyframe between `0` and `1`.
- `ease` can be an array with one easing per segment.

```tsx
<motion.div
  animate={{ x: [0, 100, null, 0] }}
  transition={{ duration: 1.2, times: [0, 0.3, 0.7, 1] }}
/>
```

## Gesture states

`whileHover`, `whileTap`, `whileFocus`, `whileDrag` and `whileInView` temporarily
animate to a target, then return to `animate`/`initial` when the gesture ends.

```tsx
<motion.button
  initial={{ opacity: 0 }}
  whileHover={{ backgroundColor: "rgba(220,220,220,1)" }}
  whileTap={{ scale: 0.96 }}
  whileInView={{ opacity: 1 }}
/>
```

## Variants

Variants are named targets shared by a component tree.

```tsx
const list = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
}

const item = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0 },
}

<motion.ul initial="hidden" animate="visible" variants={list}>
  <motion.li variants={item} />
  <motion.li variants={item} />
</motion.ul>
```

- Use an array to apply several variants: `animate={["visible", "danger"]}`.
- Variants propagate through `motion` descendants, so children can share state
  labels without receiving explicit `animate` values.
- Variant targets can contain their own `transition`.
- Dynamic variants are functions resolved with the `custom` prop.

```tsx
const variants = {
  hidden: { opacity: 0 },
  visible: (index: number) => ({
    opacity: 1,
    transition: { delay: index * 0.05 },
  }),
}

<motion.div custom={index} variants={variants} />
```

## Orchestration

Parent variant transitions can coordinate children:

- `when: "beforeChildren"` waits for the parent animation before children.
- `when: "afterChildren"` waits for children before the parent.
- `delayChildren` delays child animations.
- `staggerChildren` (or `delayChildren: stagger(...)`) distributes child delays.
- `stagger` supports `from: "first" | "last" | "center"`, an index, or a grid.

```tsx
const container = {
  visible: {
    opacity: 1,
    transition: {
      when: "beforeChildren",
      delayChildren: stagger(0.06, { from: "center" }),
    },
  },
}
```

## Motion along a path

`arc()` bends straight `x`/`y` interpolation into a curve:

```tsx
import { arc, motion } from "motion/react"

<motion.div
  animate={{ x: 200, y: -120 }}
  transition={{ duration: 0.6, path: arc() }}
/>
```

For a fixed CSS path, animate `offsetDistance` with `offsetPath` instead.

## Imperative sequences

Use `useAnimate` when you need sequencing, timeline control, selectors scoped to a
component, or animation from event handlers. See `hooks.md`.

```tsx
const [scope, animate] = useAnimate()

useEffect(() => {
  const controls = animate([
    [scope.current, { opacity: 1 }],
    ["li", { x: 0 }],
  ])
  return () => controls.stop()
}, [])
```

## Animating text content

A `MotionValue` passed as a child updates the text node directly:

```tsx
const count = useMotionValue(0)

return <motion.pre>{count}</motion.pre>
```

This is useful for counters and high-frequency values. Motion+ `AnimateNumber`,
`Typewriter` and `ScrambleText` are not installed; see `text.md` for free
alternatives.
