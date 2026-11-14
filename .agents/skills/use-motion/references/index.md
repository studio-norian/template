# Motion Reference Index

Sources: [Motion docs](https://motion.dev/docs), [React docs](https://motion.dev/docs/react),
[llms.txt](https://motion.dev/llms.txt), [full docs snapshot](https://motion.dev/llms-full.txt).
Consulted 2026-11-13. Docs shell: v14.12.0; installed package: `motion@14.14.0`.

## Start here

| Need | Read |
| --- | --- |
| Install/import in React, Next.js or vanilla JavaScript | `installation.md` |
| Add animation props to an element | `motion-component.md` |
| Build enter/update/keyframe/variant animations | `animation.md` |
| Choose timing, spring, easing, stagger or repeat | `transitions.md` |
| Handle hover, tap, focus, pan, pinch or drag | `gestures-drag.md` |
| Trigger on scroll or link values to scroll progress | `scroll.md` |
| Animate layout changes or shared elements | `layout.md` |
| Animate removal with exit animations | `presence.md` |
| Compose values without React re-renders | `motion-values.md` |
| Use imperative and utility hooks | `hooks.md` |

## Quality and integration

| Need | Read |
| --- | --- |
| Reduced motion, focus and keyboard behavior | `accessibility.md` |
| Shared transition policy, LazyMotion and bundle size | `configuration.md` |
| Keep animation smooth on low-powered devices | `performance.md` |
| Animate SVG, path drawing or morphing | `svg.md` |
| Split, roll, scramble or type text | `text.md` |
| Drag-to-reorder lists/grids | `reorder.md` |
| React 19.3 view transitions | `view-transitions.md` |
| Non-React `animate`, `scroll`, `inView` APIs | `vanilla-javascript.md` |
| Next.js App Router static export and Tauri | `nextjs-tauri.md` |
| Diagnose common failures | `troubleshooting.md` |
| Verify and report the result | `verification.md` |

## Source and version policy

- Prefer installed exports/types over a docs example when they conflict.
- Motion is the current package name for Framer Motion. Do not add `framer-motion`
  for new code in this repository.
- The free package is MIT-licensed. Motion+ (`motion-plus/*`) and Motion UI are
  paid products and are not installed here.
- The docs are broad and evolve; use the linked official pages for exact signatures
  and current migration notes.
- The React primary path uses React 19 and Next.js static export. The vanilla path
  is useful for imperative sequences, but still must run in the browser/WebView.

## Core mental model

1. `motion.*` extends an HTML/SVG element with declarative animation props.
2. An animation target is a set of values (`{ opacity: 1, x: 0 }`) or a variant label.
3. `initial`, `animate`, `exit`, `while*`, and `variants` describe states.
4. `transition` describes how to move between states.
5. Motion values (`useMotionValue`, `useTransform`, `useScroll`) update styles
   without React re-renders.
6. `AnimatePresence` keeps removed children mounted until `exit` completes.
7. Layout animation measures layout changes and animates transforms; it is not
   a general replacement for animating SVG or arbitrary CSS.
