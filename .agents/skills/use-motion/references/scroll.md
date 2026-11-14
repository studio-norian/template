# Scroll Animations

Sources: [React scroll animations](https://motion.dev/docs/react-scroll-animations),
[useScroll](https://motion.dev/docs/react-use-scroll),
[useInView](https://motion.dev/docs/react-use-in-view).

## Two different problems

- **Scroll-triggered:** run an animation when an element enters/leaves the viewport.
  Use `whileInView` or `useInView`.
- **Scroll-linked:** bind a value to scroll progress. Use `useScroll` and
  `useTransform`/`useSpring`.

Do not use `useScroll` just to trigger a one-off state change; `useInView` is smaller
and more appropriate.

## Scroll-triggered with `whileInView`

```tsx
<motion.div
  initial={{ opacity: 0, y: 16 }}
  whileInView={{ opacity: 1, y: 0 }}
  viewport={{ once: true, amount: 0.3 }}
/>
```

`viewport` options include:

- `once: true`: stop observing after first entry.
- `root`: ref to a scrollable container instead of the window.
- `margin`: expand/contract the detection area.
- `amount`: `"some"`, `"all"` or a `0`-`1` fraction.

## `useInView`

```tsx
const ref = useRef(null)
const isInView = useInView(ref, { once: true, amount: 0.5 })

return <div ref={ref}>{isInView ? "Visible" : "Hidden"}</div>
```

Options: `root`, `margin` (default `"0px"`), `once` (default `false`), `initial`
(default `false`) and `amount` (default `"some"`). The hook is React state, so put
side effects in `useEffect`.

## `useScroll`

```tsx
const { scrollYProgress } = useScroll()

return <motion.div style={{ scaleX: scrollYProgress, originX: 0 }} />
```

Returns six motion values:

- `scrollX` / `scrollY`: absolute scroll position in pixels.
- `scrollXProgress` / `scrollYProgress`: progress between resolved offsets (0-1).
- `scrollXLength` / `scrollYLength`: maximum scrollable distance.

Options:

- `container`: scrollable element ref instead of the viewport.
- `target`: element ref whose progress within the container is tracked.
- `axis`: `"x"` or `"y"` (default `"y"`).
- `offset`: `[targetPoint, containerPoint]`, default `["start start", "end end"]`.
  Points accept names (`start`, `center`, `end`), numbers (`0`-`1`), percentages,
  pixels, `vh`/`vw`.
- `trackContentSize`: opt in when content size changes should update the scroll
  metrics before the next scroll event.

Common offsets:

```tsx
// Enter from bottom, leave at top
offset: ["start end", "end start"]

// Track while the target crosses the viewport
offset: ["start end", "end end"]

// Track from top meeting top to bottom meeting top
offset: ["start start", "end start"]
```

## Compose scroll values

```tsx
const { scrollYProgress } = useScroll()
const scaleX = useSpring(scrollYProgress, {
  stiffness: 100,
  damping: 30,
  restDelta: 0.001,
})
const filter = useTransform(scrollYProgress, [0, 1], ["blur(10px)", "blur(0px)"])

return <motion.div style={{ scaleX, filter }} />
```

- Use `useTransform` for mapping progress to numbers, colors, positions or complex
  strings.
- Use `useSpring` to smooth scroll values.
- Use `{ clamp: false }` when mapping beyond the input range (for example endless
  rotation).
- Map to compositor-friendly styles (`transform`, `opacity`, `filter`, `clipPath`)
  for hardware acceleration when supported.

## Direction and velocity

```tsx
const { scrollY } = useScroll()
const [direction, setDirection] = useState("down")

useMotionValueEvent(scrollY, "change", (current) => {
  const diff = current - scrollY.getPrevious()
  setDirection(diff > 0 ? "down" : "up")
})
```

`getPrevious()` is available on scroll motion values in the docs example. Use
`useVelocity(scrollY)` for velocity-driven effects.

## Parallax

```tsx
const { scrollY } = useScroll()
const y = useTransform(scrollY, [0, 400], [0, -80], { clamp: false })

return <motion.div style={{ y }} />
```

Move background layers less than foreground layers. Disable parallax when reduced
motion is requested (`accessibility.md`).

## Horizontal sticky section

Use a tall container, a `position: sticky` inner viewport and a wide flex row. Map
the container's `scrollYProgress` to `x`; the taller the outer container, the slower
the horizontal movement.

## Performance and runtime

- Motion uses native `ScrollTimeline` where possible and IntersectionObserver for
  triggered animations.
- Scroll-linked animations are still dependent on the WebView/browser. Test them in
  the Tauri window, not only in a desktop browser.
- Avoid measuring layout every frame. Prefer motion values and transform/opacity.
- Use `usePageInView` to pause custom frame loops when the document is hidden.
