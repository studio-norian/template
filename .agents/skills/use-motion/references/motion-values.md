# Motion Values

Sources: [Motion values](https://motion.dev/docs/react-motion-value),
[useTransform](https://motion.dev/docs/react-use-transform),
[useSpring](https://motion.dev/docs/react-use-spring),
[useVelocity](https://motion.dev/docs/react-use-velocity),
[useMotionTemplate](https://motion.dev/docs/react-use-motion-template),
[useMotionValueEvent](https://motion.dev/docs/react-use-motion-value-event),
[useTime](https://motion.dev/docs/react-use-time).

## `useMotionValue`

```tsx
const x = useMotionValue(0)

return <motion.div style={{ x }} />
```

A motion value tracks state and velocity and updates the DOM without React
re-renders. It can hold a number or string.

Methods:

- `get()`, `set(value)`, `getVelocity()`
- `jump(value)`: reset velocity, stop animations and ignore attached effects.
- `isAnimating()`, `stop()`, `destroy()`
- `on(event, callback)` returns an unsubscribe function; events are `"change"`,
  `"animationStart"`, `"animationCancel"`, `"animationComplete"`.

Use `useMotionValueEvent` inside components instead of manually subscribing in
effects.

## `useTransform`

Two forms:

```tsx
// Function form: any read .get() is tracked
const doubled = useTransform(() => x.get() * 2)

// Value mapping
const opacity = useTransform(x, [-100, 0, 100], [0, 1, 0])
```

Value mapping options:

- `clamp` (default `true`); set `false` for endless mapping.
- `ease`: function or array of functions.
- `mixer`: custom interpolation between output pairs.
- Multiple named outputs can be returned in one call.

Input/output arrays must have the same length; input must be monotonically
increasing or decreasing.

## `useSpring`

```tsx
const x = useSpring(0, { stiffness: 300, damping: 30 })
const y = useSpring(x)
```

- Direct control accepts a number or unit string; `.set()` springs to the target.
- Passing another motion value makes the spring track it automatically.
- `.jump()` bypasses the spring.
- `skipInitialAnimation` avoids an initial spring when tracking a value that changes
  after mount (for example `useScroll`).

## `useVelocity`

`useVelocity(value)` returns a motion value with the source's units-per-second
velocity. It works with numeric motion values and can be chained.

```tsx
const velocity = useVelocity(x)
const scale = useTransform(velocity, [-2000, 0, 2000], [1.8, 1, 1.8])
```

## `useMotionTemplate`

Tagged template that composes motion values into a string:

```tsx
const filter = useMotionTemplate`blur(${blur}px) saturate(${saturate}%)`

return <motion.div style={{ filter }} />
```

The result updates without React re-renders. Do not interpolate untrusted text
into HTML; this is a CSS value mechanism, not an escaping boundary.

## `useTime` and frame loops

- `useTime()` returns a motion value of milliseconds since creation, updated each
  frame. Compose with `useTransform` for perpetual motion.
- `useAnimationFrame((time, delta) => {})` runs a callback each frame; return
  `undefined` conditionally to pause when appropriate.
- `usePageInView()` can pause loops when the document is hidden.

## Practical rules

- Use motion values for pointer, scroll, counters, drag and high-frequency values.
- Use React state for discrete UI state; do not mirror a motion value into state
  on every frame.
- Clean up manual `on()` subscriptions and imperative animations.
- Pass numeric motion values to transform `style` props; pass strings to matching
  style/attribute values.
- Motion values are not a persistence or data-validation layer.
