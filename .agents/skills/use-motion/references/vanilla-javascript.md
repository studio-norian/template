# Vanilla JavaScript APIs

Sources: [animate](https://motion.dev/docs/animate),
[scroll](https://motion.dev/docs/scroll),
[inView](https://motion.dev/docs/inview),
[stagger](https://motion.dev/docs/stagger),
[spring](https://motion.dev/docs/spring),
[motionValue](https://motion.dev/docs/motion-value),
[press](https://motion.dev/docs/press),
[hover](https://motion.dev/docs/hover),
[drag](https://motion.dev/docs/drag),
[frame](https://motion.dev/docs/frame).

## Entry points

```ts
import { animate } from "motion"       // hybrid
import { animate } from "motion/mini"  // smaller WAAPI-focused
```

The hybrid `animate` supports independent transforms, CSS variables, SVG paths,
single values, motion values, objects, sequences, timeline controls and third-party
renderers. Mini focuses on HTML/SVG styles and is smaller.

## `animate`

```ts
const box = document.querySelector("#box")
const controls = animate(box, { opacity: 0, x: 100 }, { duration: 0.4 })
```

- Target an element, selector, array of elements, single value, motion value or
  object.
- Transform shortcuts (`x`, `y`, `scale`, `rotate`, etc.) use the hybrid version.
- `animate(".item", { x: 300 }, { delay: stagger(0.1) })`.
- Sequences: `animate([[selector, target, transition], ...])`.
- Controls include `stop`, `play`, `pause`, `complete`, `time`, `speed` and promise
  completion; inspect installed types for the exact version.
- `animate()` returns controls; call `stop()` on unmount/cleanup.

## `scroll`

```ts
const cancel = scroll((progress, info) => {
  console.log(progress, info.y.velocity)
})

cancel()
```

- Callback receives progress `0-1` and detailed info (`x`/`y`: current, offset,
  progress, scrollLength, velocity; `time`).
- Can animate an `animate()` animation, using native ScrollTimeline where possible.
- Options: `axis`, `container`, `target`, `offset`.
- Returns a cleanup function.
- Scroll-linked animations should animate transform/opacity/filter/clipPath.

## `inView`

```ts
const stop = inView("#carousel li", (element, entry) => {
  const animation = animate(element, { opacity: 1 })
  return () => animation.stop()
}, { root: carousel, amount: 0.5, margin: "0px" })

stop()
```

- Works on selectors, elements or arrays.
- Callback receives the matched element and IntersectionObserverEntry.
- Returning a function runs when the element leaves.
- Options: `root`, `margin`, `amount` (`"some"`, `"all"`, 0-1).
- Returns a stop function.

## Other free utilities

- `stagger(interval, options)`: distribute delays; supports origin/grid/ease.
- `spring(options)`: create a spring easing/type for `animate`.
- `motionValue(initial)`: vanilla motion value.
- `press(selector, callback)`: press/double/long/repeat gestures.
- `hover(selector, callback)`: hover start/end with touch filtering.
- `drag(selector, options)`: draggable elements with constraints/momentum.
- `resize(callback, options)`: viewport/element resize observer.
- `frame(callback)`: schedule work on Motion's frame loop.
- `scopeMotion(...)`: group listeners/animations for cleanup.
- `animateView(...)`: native view transitions for JavaScript (check WebView support).

The docs contain additional utilities such as `clamp`, `mix`, `progress`,
`wrap`, `transform`, `mapValue`, `distance`, `pipe`, `delay` and effect helpers.
Consult the corresponding page before using one; do not assume Motion+ utilities
are free.

## Runtime rules

- Call after DOM creation (`useEffect`/event handler), never during module eval.
- Clean up animation controls, observers and returned stop functions.
- Respect reduced motion; vanilla Motion does not automatically know application
  policy unless you implement it.
- Mini/hybrid feature differences are real; choose deliberately.
