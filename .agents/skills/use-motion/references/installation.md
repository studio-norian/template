# Installation and Imports

Sources: [React get started](https://motion.dev/docs/react),
[React installation](https://motion.dev/docs/react-installation),
[JavaScript quick start](https://motion.dev/docs/quick-start),
[Next.js guide](https://motion.dev/docs/react-installation#nextjs).

## Compatibility

- Motion for React requires React 18.2 or newer. This repository uses React 19.3.1.
- The installed package is pinned to `motion@14.14.0`.
- Motion has no global CSS import and no required provider. `MotionConfig` is
  optional configuration, not application setup.
- Motion 14 has no breaking changes from Motion 13; the package is tree-shakable.

## Install

```sh
npm install motion
```

This repository already declares:

```json
"motion": "14.14.0"
```

Use the existing pinned version. Do not add `framer-motion` for new code; Motion is
the current package name.

## React entry points

| Import | Use |
| --- | --- |
| `motion/react` | Full React API: `motion`, `AnimatePresence`, hooks, `MotionConfig`. |
| `motion/react-client` | Server Component-friendly `motion` namespace; adds the client boundary for you. |
| `motion/react-m` | Slim `m` component used inside `LazyMotion`. |
| `motion/react-mini` | Mini hooks such as a WAAPI-only `useAnimate`. |
| `motion/react-animate-view` | `AnimateView` for React 19.3 View Transitions (separate entry point). |

Most application components in this repository should use:

```tsx
"use client"

import { motion } from "motion/react"
```

In a React Server Component (for example a page or layout that must stay a Server
Component), the docs allow:

```tsx
import * as motion from "motion/react-client"
```

This creates client components without converting the whole importing file with
`"use client"`. Do not pass event handlers or browser-only values through a Server
Component boundary just because `motion/react-client` is used.

## Next.js App Router

The official installation guide supports the App Router. Use one of these patterns:

```tsx
// A Client Component
"use client"
import { motion } from "motion/react"
```

```tsx
// A Server Component importing client-only motion components
import * as motion from "motion/react-client"
```

For this repository's static export and Tauri runtime:

- No runtime Next.js server exists. Motion works as browser/WebView JavaScript.
- `MotionConfig`, `LazyMotion`, hooks and event handlers belong in Client Components.
- Do not call `matchMedia`, `window`, `IntersectionObserver` or animation controls
  during module evaluation or prerendering.
- The initial server-rendered state is the `initial`/static state. Use
  `initial={false}` when the first client render must match the final `animate`
  values.
- Read `nextjs-tauri.md` before adding a root-level animation provider.

## Vanilla JavaScript entry points

| Import | Use |
| --- | --- |
| `motion` | Hybrid `animate`, `scroll`, `inView`, `stagger`, `spring`, motion values, gestures. |
| `motion/mini` | Smaller WAAPI-focused `animate` for simple HTML/SVG styles. |

```ts
import { animate } from "motion"

animate("#box", { opacity: 1 }, { duration: 0.3 })
```

Call vanilla APIs after the DOM exists, typically from an effect or event handler,
not during module evaluation.

## CDN

The docs show a CDN import with `motion@latest`. In a real project pin an exact
version instead of `latest`; this repository installs from npm.

## Upgrade and migration

- Motion 14 is the current major in the consulted docs and has no breaking changes
  from 13.
- Motion 11 merged Framer Motion and Motion One. If migrating old Motion One code,
  check `animate` mini/hybrid, `ease` (not `easing`), `repeatType` (not `direction`),
  `time` (not `currentTime`), `speed` (not `playbackRate`) and `complete()`
  (not `finish()`).
- Motion DevTools was incompatible with modern Motion in the consulted upgrade
  guide; do not add it to this project without checking current compatibility.
