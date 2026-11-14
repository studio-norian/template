# The Motion Component

Sources: [Motion component](https://motion.dev/docs/react-motion-component),
[React animation](https://motion.dev/docs/react-animation).

## Basic usage

Every HTML and SVG element has a `motion` counterpart.

```tsx
import { motion } from "motion/react"

<motion.div className="card" />
<motion.circle cx={0} />
```

It accepts the normal element props and adds animation props. Motion components
update animated values outside React's render cycle, so they do not re-render the
component on every frame.

## Core animation props

- `initial`: starting state, variant label, array of labels, or `false`.
- `animate`: target state; the component animates when it changes.
- `exit`: target when removed inside `AnimatePresence`.
- `transition`: default timing/physics for this component.
- `variants`: named animation targets.
- `style`: normal styles plus motion values and independent transforms.
- `onUpdate`: called every frame with latest values.
- `onAnimationStart` / `onAnimationComplete`: called with the target/variant label.
- `whileHover`, `whileTap`, `whileFocus`, `whileDrag`, `whileInView`, `whilePinch`.
- `drag`, `layout`, `layoutId`, `viewport`, `custom`.

```tsx
<motion.button
  initial={{ opacity: 0, y: 8 }}
  animate={{ opacity: 1, y: 0 }}
  whileHover={{ scale: 1.03 }}
  whileTap={{ scale: 0.97 }}
  transition={{ type: "spring", stiffness: 300, damping: 24 }}
/>
```

## Animatable values

Motion can animate numbers, unit strings, colors, complex strings with multiple
numbers/colors, `display` toggles, and `visibility`. Values generally need to be
the same type; colors can mix formats. `x`, `y`, width/height and inset values can
convert between unit types. `height: "auto"` is supported.

Independent transform shortcuts:

- translate: `x`, `y`, `z`
- scale: `scale`, `scaleX`, `scaleY`
- rotate: `rotate`, `rotateX`, `rotateY`, `rotateZ`
- skew: `skewX`, `skewY`
- perspective: `transformPerspective`
- origin: `originX`, `originY`, `originZ`

```tsx
<motion.div
  animate={{ x: 100, scale: 1.1, rotate: 8 }}
  style={{ originX: 0.5 }}
/>
```

Prefer independent transforms over building a `transform` string: Motion can
hardware-accelerate them and compose them with gestures.

## `style`

`style` accepts motion values and transform shortcuts.

```tsx
const x = useMotionValue(0)

<motion.div style={{ x, opacity: 0.8 }} />
```

Passing a motion value avoids React re-renders. For SVG attributes, pass the
motion value through the attribute itself when appropriate:

```tsx
<motion.circle cx={cx} />
```

## SVG

Use `motion.svg`, `motion.path`, `motion.circle`, and so on. SVG `x`/`y`/`scale`
style transforms differ from SVG attributes. Use `attrX`, `attrY` and `attrScale`
to target attributes. See `svg.md`.

## Custom components

Use `motion.create()` for a component that forwards a ref:

```tsx
const MotionCard = motion.create(Card)
```

The target component must forward its ref to the DOM element being animated. In
React 19, `ref` can be read from props; in React 18, use `forwardRef`.

```tsx
const Card = (props) => <div ref={props.ref} />
const MotionCard = motion.create(Card)
```

- Do not call `motion.create()` inside a render function; it creates a new component
  each render and breaks animations.
- Motion filters motion-only props before forwarding. Use
  `motion.create(Component, { forwardMotionProps: true })` only when the wrapped
  component intentionally needs those props.
- `motion.create("custom-element")` creates a custom DOM element.

## Server rendering

Motion components render their initial state on the server. The docs example:

```tsx
// Server outputs translateX(100px)
<motion.div initial={false} animate={{ x: 100 }} />
```

If persisted preferences or `matchMedia` change the first client markup, expect a
hydration mismatch. Keep the first render deterministic or gate preference-dependent
UI in a client bootstrap boundary.

## Performance

- Animate `transform` and `opacity` where possible.
- Use motion values for high-frequency values (pointer, scroll, counters).
- Use `layout` for layout changes instead of animating width/height manually.
- Avoid creating new variants or transition objects on every render when they are
  passed deeply into a large tree; keep them stable.
- For large trees, consider `LazyMotion` and `m` (see `configuration.md`).
