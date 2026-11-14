# Configuration, LazyMotion and Bundle Size

Sources: [MotionConfig](https://motion.dev/docs/react-motion-config),
[LazyMotion](https://motion.dev/docs/react-lazy-motion),
[Reduce bundle size](https://motion.dev/docs/react-reduce-bundle-size).

## `MotionConfig`

Use one root-level `MotionConfig` (Client Component) for shared policy:

```tsx
"use client"

import { MotionConfig } from "motion/react"

export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user" transition={{ duration: 0.25 }}>
      {children}
    </MotionConfig>
  )
}
```

Props:

- `transition`: fallback transition for child motion components.
- `reducedMotion`: `"user"` (recommended), `"always"` or `"never"`.
- `transformPagePoint`: correct pointer coordinates for CSS transforms or SVG
  viewBoxes. Use `correctParentTransform(ref)` or `transformViewBoxPoint(ref)`.
- `nonce`: propagate a CSP nonce to Motion-generated style blocks.

`correctParentTransform` example:

```tsx
<div ref={ref} style={{ transform: "scale(0.5)" }}>
  <MotionConfig transformPagePoint={correctParentTransform(ref)}>
    <motion.div drag />
  </MotionConfig>
</div>
```

## `LazyMotion` and `m`

`motion` preloads all features (~43kb). `LazyMotion` + `m` can reduce the initial
bundle to roughly 5kb and load a feature subset.

```tsx
import { LazyMotion, domAnimation } from "motion/react"
import * as m from "motion/react-m"

<LazyMotion features={domAnimation}>
  <m.div animate={{ opacity: 1 }} />
</LazyMotion>
```

Feature bundles:

- `domAnimation`: animations, variants, exit animations and tap/hover/focus
  gestures (~+24kb).
- `domMax`: all of the above plus pan/drag and layout animations (~+38kb).

Use `m` everywhere inside `LazyMotion`; `strict` throws if a full `motion`
component appears inside. Async loading is possible by passing a function that
returns a feature bundle.

```tsx
const loadFeatures = () => import("./motion-features").then((mod) => mod.default)

<LazyMotion features={loadFeatures} strict>
  <m.div />
</LazyMotion>
```

- Dynamic import must return the feature bundle export, not the module namespace.
- `LazyMotion` and the `m` namespace must stay within a client boundary in Next.js.
- Do not wrap the entire app in `LazyMotion` if a few isolated animations do not
  justify the extra indirection; measure before optimizing.
- Tree shaking already removes unused named exports; the full `motion` component is
  the main fixed cost.

## CSP

If the app sets a Content Security Policy with a style nonce, pass the same nonce to
`MotionConfig nonce={nonce}`. Verify the actual generated styles in the built app;
do not weaken CSP to make animations work.

## Placement in this repository

- `providers/app-providers.tsx` is the client bootstrap. Add a Motion provider there
  only if tree-wide defaults are needed.
- Keep `MotionConfig` inside the existing Mantine/Query/i18n provider tree.
- A root provider is a client component; the static export still renders a loader
  before the client bootstrap, so do not create a second hydration boundary.
- Motion+ `Motion UI` components require a separate paid package and registry setup;
  they are outside this template.
