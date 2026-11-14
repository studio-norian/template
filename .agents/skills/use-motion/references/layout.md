# Layout Animation

Sources: [Layout animation](https://motion.dev/docs/react-layout-animations),
[LayoutGroup](https://motion.dev/docs/react-layout-group),
[Reorder](https://motion.dev/docs/react-reorder).

## The `layout` prop

```tsx
<motion.div layout />
```

Motion measures the layout before and after a React render and animates the change
using transforms. It works for size, position, grid columns, reorder and list
insertion/removal. Use `style` or `className` to drive the layout change, not
`animate`/`whileHover`, which `layout` would compete with.

```tsx
<motion.div
  layout
  style={{ justifyContent: isOn ? "flex-start" : "flex-end" }}
/>
```

`layout="position"` animates position only and lets size snap. Use it for content
such as images/text changing aspect ratio where scaling would distort.

## Shared elements with `layoutId`

Two elements with the same `layoutId` animate between each other:

```tsx
{selected ? (
  <motion.div layoutId="card" />
) : (
  <motion.button layoutId="card" />
)}
```

- The component being animated **to** supplies the transition.
- If the original remains mounted, the two crossfade.
- Wrap conditional shared elements in `AnimatePresence` when the old element must
  animate out before removal.

## Layout transitions

```tsx
<motion.div
  layout
  transition={{ layout: { type: "spring", duration: 0.4, bounce: 0.2 } }}
/>
```

`mass: "auto"` derives spring mass from element size. Larger elements settle later
while retaining the same bounce character.

## Advanced layout props

- `layoutScroll` on a scrollable container so children account for scroll offset.
- `layoutRoot` on fixed-position containers so children account for page scroll.
- `LayoutGroup` synchronizes layout animations across siblings that do not re-render
  together.
- `layoutAnchor={{ x, y }}` sets the parent-relative anchor (`0` top/left, `1`
  bottom/right).
- `layout="position"` for position-only animation.

```tsx
<LayoutGroup>
  <Accordion />
  <Accordion />
</LayoutGroup>
```

```tsx
<motion.div layoutScroll style={{ overflow: "scroll" }} />
<motion.div layoutRoot style={{ position: "fixed" }} />
```

## Distortion and style issues

Because layout animation uses `scale`, children can look stretched.

- Add `layout` to direct children that must stay undistorted.
- `borderRadius` and `boxShadow` are corrected automatically when set via `style`,
  `animate` or another animation prop.
- Borders can still look stretched; use a padded parent with a background instead.
- Animate `transform`/opacity rather than layout properties when possible.
- SVG does not support layout animations; animate SVG attributes instead.
- Layout animation is blocked during horizontal window resize.
- Scrollbar appearance can trigger layout animation; reserve space with
  `scrollbar-gutter: stable`.

## Reorder

Use `Reorder.Group`/`Reorder.Item` for drag-to-reorder lists and grids. Read
`reorder.md` for the API, keyboard behavior and exit animations.

## Choosing layout vs AnimateView

- Motion `layout` animates the real elements using transforms. It is interruptible,
  handles multiple simultaneous changes and is generally smoother for app UI.
- Native View Transitions (`AnimateView`) snapshot old/new views. They are useful
  for page-level transitions but are less suitable for continuously interruptible
  app interactions and may vary by WebView. Read `view-transitions.md`.
