---
name: use-motion
description: Build, explain, debug and migrate Motion (motion.dev) animations in React, Next.js static export and Tauri. Use for motion components, variants, transitions, gestures, drag, scroll, layout, AnimatePresence, motion values, LazyMotion, accessibility, performance, vanilla JavaScript and verification with the installed motion package.
---

# Use Motion

## Responsibility

Own animation behavior. Delegate static spacing and color to use-mantine.

**Acceptance.** Check interruption, cleanup and reduced motion.

## Purpose and Scope

Create production-quality UI animation with the free `motion` package (formerly
Framer Motion). The primary target is React 19 in this repository's Next.js App
Router static export embedded by Tauri. The same package also exposes vanilla
JavaScript APIs.

This skill covers the free package only. Motion+ components (`motion-plus/*`)
and Motion UI are paid products and are not installed. Do not import them unless
the user separately installs and licenses them.

The official Motion docs were consulted on 2026-11-13. The docs shell reported
v14.12.0 while the installed package is `motion@14.14.0`; verify installed exports
and types before relying on a version-sensitive detail. Exact prop inventories
belong to the official API pages linked from each reference.

## Inputs and Prerequisites

- Inspect `package.json`, the lockfile, the nearest client/server boundary and the
  component being animated. Check package.json first. In generated products add Motion only when needed with `npm run module:add -- --name motion`. Confirm the installed version.
- This repository pins `motion@14.14.0`; React 19.3.1 satisfies Motion's React 18.2+
  requirement. Next.js uses static export and Tauri supplies the WebView.
- Identify whether the animation is declarative (props), imperative (`useAnimate`
  or `animate()`), scroll-linked, layout-driven, gesture-driven or view-transition
  driven.
- Identify accessibility constraints, reduced-motion behavior, target window size
  and whether the animation must survive SSR/prerendering.
- For non-trivial visual emphasis or hierarchy decisions, consult
  [how-design](../how-design/SKILL.md); this skill owns routine motion durations,
  easing and accessibility behavior. Do not add a motion package outside the
  installed stack.

## Reference Routing

| Reference | Read when |
| --- | --- |
| `references/index.md` | Choosing the right topic reference. |
| `references/installation.md` | Installing, importing, Next.js/React Server Component or package entry points. |
| `references/motion-component.md` | Using `motion.*`, animation props, transforms, `style`, custom components or callbacks. |
| `references/animation.md` | Enter/update animations, keyframes, variants, propagation and orchestration. |
| `references/transitions.md` | Tween, spring, inertia, easing, repeat, delay, stagger and transition inheritance. |
| `references/gestures-drag.md` | Hover, tap, focus, pan, pinch, drag, constraints, drag controls and gesture events. |
| `references/scroll.md` | `whileInView`, `useInView`, `useScroll`, parallax, progress and scroll-linked values. |
| `references/layout.md` | `layout`, `layoutId`, `LayoutGroup`, `layoutScroll`, shared elements and layout troubleshooting. |
| `references/presence.md` | Exit animations, `AnimatePresence`, keys, presence hooks and `mode` behavior. |
| `references/motion-values.md` | `useMotionValue`, `useTransform`, `useSpring`, `useVelocity`, `useMotionTemplate`, `useTime`. |
| `references/hooks.md` | `useAnimate`, `useAnimationFrame`, `useInView`, `useDragControls`, `usePageInView`, `useReducedMotion`. |
| `references/accessibility.md` | Reduced motion, focus, keyboard interaction and safe animation alternatives. |
| `references/configuration.md` | `MotionConfig`, `LazyMotion`, `m`, feature bundles and CSP/nonce behavior. |
| `references/performance.md` | Rendering cost, hardware acceleration, transform/opacity choices and profiling. |
| `references/svg.md` | SVG attributes, `viewBox`, line drawing, path morphing and SVG drag. |
| `references/text.md` | Split/rolling/scramble/typewriter text, accessibility and the Motion+ boundary. |
| `references/reorder.md` | Drag-to-reorder lists/grids, keyboard support and reorder exit animations. |
| `references/view-transitions.md` | `AnimateView`, React 19.3 view transitions, shared names and transition types. |
| `references/vanilla-javascript.md` | `animate`, `scroll`, `inView`, `stagger`, `press`, `hover`, `drag`, `frame` and other non-React APIs. |
| `references/nextjs-tauri.md` | Client boundaries, prerendering, static export, Tauri WebView and hydration constraints. |
| `references/troubleshooting.md` | Missing animations, refs, exit/layout bugs, Strict Mode, reduced motion and SSR failures. |
| `references/verification.md` | Choosing meaningful checks and reporting runtime verification. |

Load only the references needed for the task. Files under `references/` are
relative to this skill directory; application paths are project-root-relative.

## Workflow

Select semantic motion roles. Disable nonessential transitions under reduced motion or the product motion preference. Verify the same success state without animation.

1. **Inspect:** Read the current component, imports, package version and client
   boundary. Check whether the element is a `motion` component, a custom component,
   a reorderable list or a plain DOM target.
2. **Choose the API:**
   - Use `motion.*` props for state-driven UI animation.
   - Use `AnimatePresence` for removal/exit animation.
   - Use variants and transitions for coordinated sequences.
   - Use layout animation for size/position changes and shared elements.
   - Use `useScroll`/`whileInView` for scroll-triggered or scroll-linked effects.
   - Use `useAnimate`/`animate()` for imperative sequences or non-React targets.
   - Use `AnimateView` only when React 19.3+ view transitions are appropriate.
3. **Respect runtime boundaries:** In Next.js App Router, use a Client Component
   (`"use client"`) or import `* as motion from "motion/react-client"` in a Server
   Component. Never touch `window`, `matchMedia` or DOM nodes during module
   evaluation/prerendering. Read `nextjs-tauri.md` for this repository.
4. **Design the animation:** Prefer transforms and opacity. Define enter/update/
   exit states, transition type, interruption behavior, reduced-motion fallback
   and cleanup. Avoid animating layout properties when a transform/layout solution
   is available.
5. **Implement:** Keep animation concerns in the component or a feature component.
   Use `MotionConfig` for shared policy and `LazyMotion` only when bundle size
   justifies the extra boundary. Do not introduce Motion+ imports.
6. **Verify:** Select checks from [verification rules](../../rules/verification.md).
   Exercise the real interaction, reduced-motion mode, unmount/cleanup and the
   target WebView. Follow `references/verification.md`.
7. **Report:** State files changed, API/version choice, reduced-motion behavior,
   checks actually run and any browser/desktop limitation.

## Expected Output

- Working animation code using `motion` correct for the installed version.
- Accessible behavior and deterministic first render under static export.
- No Motion+ imports or extra animation dependencies unless explicitly requested.
- A concise verification report distinguishing type/build checks from runtime tests.

## Verification and Completion

- The animation reaches its intended state and can be interrupted/reversed without
  stale values or leaked listeners.
- Unmounting removes observers, animation controls and exit children correctly.
- Reduced Motion is respected without changing the semantic content.
- Applicable frontend checks pass.
- Native/WebView behavior is not claimed unless exercised in the Tauri runtime.

## Failure and Recovery

- Missing animation: confirm the element is a `motion.*` component, the target value
  changes, and the component re-renders or the motion value updates.
- Custom component refuses animation: forward its ref and use `motion.create()`.
- Exit animation missing: the child must be a direct, uniquely keyed child of
  `AnimatePresence`; the boundary must stay mounted.
- Layout distortion: add `layout` to children, use `layout="position"`, and read
  the layout reference.
- Hydration mismatch: remove browser branches from initial markup, use a client
  boundary, or delay preference-dependent rendering.
- LazyMotion error: use `m` from `motion/react-m` inside `LazyMotion`, or remove
  `strict` only after understanding the bundle trade-off.
- Motion+ import failure: stop; the package is paid/not installed. Implement the
  free equivalent or ask the user to license and install Motion+.

## Example

Request: "Animate the settings card in when it mounts, stagger its options, and
respect reduced motion."

Expected behavior: use a Client Component, `motion.div` with `initial`/`animate`,
variants plus `stagger`, and `MotionConfig reducedMotion="user"`; verify the build
and reduced-motion path without adding Motion+.
