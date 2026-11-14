# Animation Performance

Source: [Animation performance](https://motion.dev/docs/performance),
[Reduce bundle size](https://motion.dev/docs/react-reduce-bundle-size),
[Web animation performance tier list](https://motion.dev/magazine/web-animation-performance-tier-list).

## Rendering pipeline

Browser rendering steps:

1. **Layout**: size/position calculations.
2. **Paint**: draw layers.
3. **Composite**: combine layers on screen.

Animating layout properties (`height`, `width`, `top`, `padding`, `border-width`)
forces layout and paint. Animating `transform` and `opacity` usually affects only
the compositor and is the safest default.

Good choices:

- `transform` and independent transforms (`x`, `y`, `scale`, `rotate`)
- `opacity`
- `filter` / `clip-path` where browser support allows
- SVG attributes only when necessary; test them

Expensive choices:

- width/height/layout properties
- `box-shadow` (prefer `filter: drop-shadow(...)`)
- `border-radius` (prefer `clip-path: inset(...)` where suitable)
- large blurred layers
- animating CSS variables (always triggers paint)

## Hardware acceleration

Motion uses the Web Animations API and native `ScrollTimeline` where possible.
`transform`/`opacity` animations can run off the main thread. independent transforms
are also hardware accelerated. CSS variables are not accelerated even if consumed
by `transform`; animate the transform itself.

Acceleration is progressive enhancement, not a guarantee. Browser/WebView rules
vary; test the Tauri WebView and low-powered devices.

## Practical checklist

- Animate transform/opacity for frequent UI motion.
- Use `layout` rather than manually animating width/height for layout changes.
- Use `useMotionValue` for pointer/scroll/high-frequency values.
- Avoid React state updates every frame.
- Keep animated element count and surface area small.
- Use `will-change: transform` sparingly; each layer consumes GPU memory.
- Avoid animating huge backgrounds, blurs or filters over large areas.
- Bound scroll listeners and use Motion's native scroll APIs instead of manual
  `requestAnimationFrame` scroll handlers.
- Pause frame loops when the page is hidden (`usePageInView`).
- Test with reduced motion and with CPU/GPU throttling where available.
- Profile in the actual WebView, not only Chrome on a fast desktop.

## Text and split animations

Splitting text creates many DOM nodes. Prefer animating fewer, smaller elements.
`transform`/`opacity` on each character is cheaper than layout or per-character
blur. `innerText` updates for typewriter/scramble effects trigger layout; use
monospace fonts where possible and consider `contain: layout`.

## Scroll-linked animations

- Prefer `useScroll`/`scroll` with transform/opacity/filter/clipPath.
- Use native ScrollTimeline support where available.
- Avoid reading layout in scroll callbacks every frame.
- Use `useTransform` and springs to smooth values without React state.

## Diagnostics

- Chrome Performance panel / WebView inspector for long tasks and paint.
- MotionScore (external) can help audit animations.
- React DevTools Profiler for accidental re-renders; motion values should avoid
  per-frame React updates.
- Test the exported app and the Tauri WebView, not only the dev server.
