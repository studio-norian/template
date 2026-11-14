# Text Animation

Source: [Text animation](https://motion.dev/docs/text-animation).

## Split text requires spans

CSS cannot target an arbitrary character. Split text into `<span>` elements, or use
a split utility, then animate the elements with stagger.

```tsx
animate(
  "h1 span",
  { opacity: 1, y: 0 },
  { delay: stagger(0.03) }
)
```

Requirements:

- Character spans need `display: inline-block` for transforms.
- Preserve the accessible sentence on the container (`aria-label`) and hide the
  decorative spans from assistive technology.
- Split after fonts load; line splitting depends on rendered line boxes.
- Splitting creates many nodes; keep the animated range reasonable.

## Free Motion approach

The free `motion` package provides `animate`, `stagger`, `useTransform`,
`useMotionValue` and `motion` components. It does **not** include Motion+'s
`splitText`, `ScrambleText`, `Typewriter`, `AnimateNumber`, `Ticker` or `Cursor`.
Implement the split/measurement yourself, or use CSS/HTML structure, unless the user
licenses Motion+.

## Stagger and reveal

```tsx
animate(
  chars,
  { opacity: 1, y: 0 },
  { delay: stagger(0.04, { from: "center" }) }
)
```

For a clipped reveal, wrap lines in an overflow-hidden container and animate
`y` from `"120%"` to `"0%"`. Add slight bottom padding/negative margin if glyph
descenders clip.

## Rolling text

Stack two copies of the label in a clipped one-line window. Animate one out and the
other in. Keep the visual copies `aria-hidden` and put the real label on the button
via `aria-label` so screen readers do not announce it twice. Trigger on hover and
focus for keyboard users.

## Scramble and typewriter

These techniques update text over time. Updating React state every tick is costly;
the free approach is a `motion` component rendering a `MotionValue` as text, with an
effect/timer updating the value. Use monospace fonts for scramble to reduce layout
jitter. Clear intervals/timeouts on unmount.

Motion+ `ScrambleText`/`Typewriter` provide natural cadence, cursor styling and
accessibility handling; they are not installed here.

## Number animation

Do not split numbers into characters. Animate the numeric value (motion value or
state) and format with `Intl.NumberFormat`, preserving locale/currency/percentage
semantics. Motion+ `AnimateNumber` uses layout animation for digit transitions; a
free alternative is a `motion.span`/`motion.pre` bound to a motion value.

## Scroll word reveal

Split into word spans, keep the full sentence accessible, and map a scroll progress
value to each word's opacity. Use a small progress range per word; do not set React
state on every scroll frame.

## Performance

- Prefer `transform`/`opacity` per character.
- Avoid per-character blur on large text.
- Reduce DOM churn; reuse split spans when content is stable.
- Typewriter/scramble `innerText` updates trigger layout; use `contain: layout`
  where appropriate and test.
- Profile in the Tauri WebView on a modest device.
