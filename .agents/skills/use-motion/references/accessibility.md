# Accessibility and Reduced Motion

Sources: [Accessibility](https://motion.dev/docs/react-accessibility),
[useReducedMotion](https://motion.dev/docs/react-use-reduced-motion),
[MotionConfig](https://motion.dev/docs/react-motion-config),
[Reorder accessibility](https://motion.dev/docs/react-reorder#keyboard-accessibility).

## Automatic reduced motion

Wrap the app or animated region in:

```tsx
<MotionConfig reducedMotion="user">
  {children}
</MotionConfig>
```

When reduced motion is active, Motion disables transform and layout animations while
preserving opacity/color transitions. Values:

- `"user"`: follow the OS/browser preference.
- `"always"`: force reduced motion (useful for debugging/testing).
- `"never"`: ignore the preference (do not use as a default for product UI).

This is the preferred baseline. It avoids per-component `matchMedia` branches and
keeps the accessibility behavior consistent.

## Manual behavior with `useReducedMotion`

Use the hook when a design needs a specific alternative:

```tsx
const reduce = useReducedMotion()

const animate = open
  ? { opacity: 1, x: reduce ? 0 : 0 }
  : { opacity: 0, x: reduce ? 0 : -24 }
```

Common substitutions:

- Replace large `x`/`y`/scale motion with opacity fades.
- Disable parallax and large background movement.
- Stop autoplaying background video.
- Avoid continuous infinite motion unless the user explicitly starts it.
- Keep functional state changes understandable without motion.

## Hydration and SSR

`useReducedMotion` reads browser media queries. Do not let it change the initial
server-rendered markup in a way that differs on the client. Options:

- Use `MotionConfig reducedMotion="user"` and let Motion handle suppression.
- Apply preference-dependent layout in an effect after mount.
- Gate preference-dependent animation UI behind the app's client bootstrap boundary.
- Use CSS media queries for purely visual, non-structural changes.

## Focus and keyboard

- Use semantic buttons/links for interactive gestures.
- `whileFocus` follows `:focus-visible`; keep a visible focus indicator.
- Tap gestures are keyboard accessible (`Enter`), but do not rely solely on
  `whileTap` for activation; use real `onClick`/button behavior for the action.
- `Reorder.Group` has keyboard reordering: arrows move focus/item, Home/End jump,
  Space grabs/drops, Escape cancels. Preserve those semantics and do not intercept
  keys without an alternative.
- Modal/overlay animations must preserve focus management and escape behavior from
  the underlying component library (for example Mantine).
- Decorative split-text spans should be `aria-hidden`; keep the accessible string on
  the container/button.

## Content and motion safety

- Do not animate essential information in a way that is unavailable without motion.
- Avoid rapid flashing, large parallax and camera-like zoom for preference-sensitive
  users.
- Reduce the number of simultaneously moving elements on low-powered devices.
- Test with reduced motion enabled and with keyboard-only navigation.
