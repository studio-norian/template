# Transitions: Tween, Spring and Inertia

Source: [Transitions](https://motion.dev/docs/react-transitions),
[Tween](https://motion.dev/docs/tween), [Spring](https://motion.dev/docs/spring).

## Where transitions apply

```tsx
<motion.div
  animate={{ x: 100, opacity: 1 }}
  transition={{ type: "spring", stiffness: 300, damping: 26 }}
/>
```

- A `transition` prop on the component is the default for its animation props.
- An animation prop can override it inline:
  `whileHover={{ scale: 1.1, transition: { duration: 0.15 } }}`.
- Value-specific transitions use a keyed map with a `default` fallback.
- `MotionConfig transition={...}` sets a tree-wide default.
- A more specific transition replaces lower-specificity values unless
  `inherit: true` is set.

```tsx
<motion.div
  animate={{ x: 0, opacity: 1 }}
  transition={{
    default: { type: "spring" },
    opacity: { ease: "linear" },
  }}
/>
```

## Types

| `type` | Shape |
| --- | --- |
| `"tween"` | Duration plus easing. Best for opacity, colors and non-physical values. |
| `"spring"` | Physics-based or duration-based spring. Default for transform-like values. |
| `"inertia"` | Decelerates from initial velocity; used by drag momentum. |

## Tween

- `duration`: default `0.3`; keyframes default `0.8`.
- `ease`: `"linear"`, `"easeIn"`, `"easeOut"`, `"easeInOut"`, `"circIn"`,
  `"circOut"`, `"circInOut"`, `"backIn"`, `"backOut"`, `"backInOut"`,
  `"anticipate"`, a four-number cubic bezier, a custom function, or an array per
  keyframe segment.
- `times`: keyframe positions from `0` to `1`; length must match keyframes.
- `delay`: seconds; negative values start into the animation.
- `repeat`, `repeatType` (`"loop"`, `"reverse"`, `"mirror"`), `repeatDelay`.

## Spring

Physics options:

- `stiffness` (default `1` in the React prop docs)
- `damping` (default `10`)
- `mass` (default `1`; `mass: "auto"` for layout size-based mass)
- `velocity` (defaults to current value velocity)
- `restSpeed` (default `0.1`)
- `restDelta` (default `0.01`)

Duration/bounce options:

- `bounce`: `-1` to `1`, default `0.25`; negative is overdamped.
- `duration`: exact duration when `bounce` is set; does not incorporate velocity.
- `visualDuration`: overrides `duration`; the time to visually reach the target,
  while incorporating interruption velocity.

`bounce` and `duration` are overridden by `stiffness`, `damping` or `mass`.

```tsx
<motion.div
  animate={{ rotate: 90 }}
  transition={{ type: "spring", visualDuration: 0.45, bounce: 0.2 }}
/>
```

## Inertia

Used for momentum and drag transitions:

- `power` (default `0.8`): farther target at higher values.
- `timeConstant` (default `700`): deceleration time.
- `modifyTarget(target)`: snap/customize the computed target.
- `min` / `max`: boundaries, with spring bounce.
- `bounceStiffness` (default `500`) and `bounceDamping` (default `10`).

```tsx
<motion.div
  drag
  dragTransition={{
    power: 0.2,
    modifyTarget: (target) => Math.round(target / 50) * 50,
  }}
/>
```

## Stagger

```tsx
import { stagger } from "motion/react"

const transition = {
  delayChildren: stagger(0.08, { from: "center" }),
}
```

`stagger` distributes delays across children, supports `from` origins, an `ease`
distribution, and a `[columns, rows]` grid option. Use it with variant
orchestration (`delayChildren` / `staggerChildren`).

## Layout transitions

Layout animations use the `layout` transition key so layout timing can differ from
other properties:

```tsx
<motion.div
  layout
  animate={{ opacity: 0.6 }}
  transition={{ layout: { type: "spring", duration: 0.4 } }}
/>
```

Shared layout transitions use the transition of the element being animated **to**.

## Selection guidance

- Use springs for direct manipulation, gestures, layout and physical UI.
- Use tweens for opacity, color and precise choreography.
- Use inertia for momentum after drag/scroll.
- Keep durations short for frequent micro-interactions; coordinate longer sequences
  with variants or `useAnimate`.
- Verify interruption: springs should retarget smoothly; tween keyframes may snap
  if interrupted unless designed with wildcards.
