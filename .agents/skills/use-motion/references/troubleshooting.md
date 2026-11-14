# Troubleshooting

Sources: [Motion troubleshooting](https://motion.dev/troubleshooting),
[Layout troubleshooting](https://motion.dev/docs/react-layout-animations#troubleshooting),
[AnimatePresence troubleshooting](https://motion.dev/docs/react-animate-presence#troubleshooting),
[Drag troubleshooting](https://motion.dev/docs/react-drag#troubleshooting),
[LazyMotion](https://motion.dev/docs/react-lazy-motion).

## Nothing animates

- Confirm the target is a `motion.*` component, not a plain DOM element.
- Confirm the value actually changes between renders; setting the same target does
  nothing.
- If animating a custom component, forward its ref and use `motion.create()`.
- `initial={false}` suppresses the enter animation by design.
- Check that a parent transition does not override the intended one, and that the
  animation is not disabled by reduced motion (`MotionConfig reducedMotion`).

## Ref or custom component errors

- The wrapped component must forward the ref to the animated DOM node.
- React 19 can pass `ref` through props; React 18 needs `forwardRef`.
- Do not create a motion component inside render; define it at module scope.
- `AnimatePresence` `popLayout` requires immediate custom children to forward a ref.

## Exit animations do not run

- The exiting element must be a direct child of `AnimatePresence`.
- Every direct child needs a stable unique `key`.
- Keep `AnimatePresence` mounted outside the conditional.
- Do not use array index as a key when items reorder.
- Props cannot update after removal; use `custom`/`usePresenceData` for exit data.
- `mode="wait"` supports one child at a time.
- For layout + exit, use `LayoutGroup`; for `popLayout`, ensure a non-static parent
  position.

## Layout animation problems

- `display: inline` cannot be transformed; use block/inline-block/flex/grid.
- Animate layout via `style`/`className`, not `animate`/`whileHover`.
- Add `layout` to distorted children; use `layout="position"` for aspect-ratio
  changes.
- Use `layoutScroll` inside scroll containers and `layoutRoot` inside fixed parents.
- SVG is not supported by layout animation; animate SVG attributes instead.
- Layout animations are blocked during horizontal window resize.
- Reserve scrollbar space with `scrollbar-gutter: stable` if scrollbar appearance
  triggers unwanted animation.
- Inside a CSS-transformed ancestor, drive the transform with a motion value or
  Motion cannot measure it correctly.

## Drag moves the wrong distance

- A CSS-transformed parent changes pointer coordinates; use
  `MotionConfig transformPagePoint={correctParentTransform(ref)}`.
- An SVG `viewBox` mismatch requires `transformViewBoxPoint(ref)`.
- Child `<img>` elements may show the browser ghost drag; add `draggable={false}`.
- Provide a drag handle with `useDragControls` when the whole item should not drag.

## Scroll animation not updating

- `useScroll` tracks the viewport by default; pass `container`/`target` refs when
  tracking an element.
- Ensure the ref is attached before the hook measures; pass the same ref to the DOM.
- Use the correct `offset` points; `"start end"` means target start meets container
  end.
- `useInView` is state; run side effects in `useEffect`, not during render.
- Scroll-linked effects depend on the WebView; test in Tauri.

## LazyMotion / `m` failures

- Use `m` from `motion/react-m` inside `LazyMotion`, not `motion`.
- `strict` intentionally throws when a full `motion` component is nested.
- A dynamic `features` import must return the feature bundle export.
- Do not use `m` without a `LazyMotion` feature provider.
- Mini/hybrid `useAnimate` support differs; check the import.

## Reduced motion not working

- Set `MotionConfig reducedMotion="user"` at the root.
- The OS/browser setting must be enabled; some WebViews do not expose it
  consistently—verify on the target.
- `useReducedMotion` branches can cause hydration mismatches if they alter initial
  markup; apply after mount or use MotionConfig.
- Reduced motion disables transform/layout animation but preserves opacity/color.

## Hydration mismatch

- Remove `window`, `matchMedia`, `Date.now()`, `Math.random()` and storage reads
  from initial render paths.
- Use a client bootstrap/readiness gate for persisted preferences.
- Use `initial={false}` when server and client must show the same final state.
- Do not conditionally render a different tree based on reduced motion before
  hydration.

## Motion+ import failure

`motion-plus`, `motion-plus/react`, `motion-plus-vue`, `splitText`, `Typewriter`,
`ScrambleText`, `AnimateNumber`, `Ticker`, `Cursor` and Motion UI are paid/not
installed. Replace with free APIs or ask the user to license and install Motion+.

## Cleanup leaks

- Stop `useAnimate`/`animate()` controls on unmount.
- Unsubscribe manual motion-value listeners (`on()`), or use
  `useMotionValueEvent`.
- Stop `inView`/`scroll`/frame loops.
- Verify Strict Mode development double-mount does not duplicate listeners.
