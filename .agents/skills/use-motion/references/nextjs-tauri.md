# Next.js Static Export and Tauri

Sources: [React installation / Next.js](https://motion.dev/docs/react-installation#nextjs),
[Next.js static export](https://nextjs.org/docs/app/guides/static-exports),
[This repository's architecture](../../../rules/architecture.md).

## Client boundary

Motion's interactive APIs use state, effects, refs and browser APIs. In the App
Router:

```tsx
"use client"

import { motion } from "motion/react"
```

Or, from a Server Component, import the client namespace:

```tsx
import * as motion from "motion/react-client"

export default function Page() {
  return <motion.div animate={{ opacity: 1 }} />
}
```

Do not pass event handlers or browser-only objects through a Server Component
boundary. For `MotionConfig`, `LazyMotion`, hooks and `AnimatePresence`, use a Client
Component.

## Static export constraints

- `output: "export"` produces `out/`; Tauri embeds it with no Next.js server.
- No Server Actions, runtime API routes, SSR, request cookies/headers or image
  optimization server.
- Motion renders initial markup at build/prerender time. Browser-only branches
  (`matchMedia`, `window`, random values, dates) must be deferred.
- `useReducedMotion` and `usePageInView` read browser state. Use
  `MotionConfig reducedMotion="user"` for automatic suppression; for bespoke
  branches, apply them after mount or behind the app's client bootstrap.
- `AnimateView` requires the browser View Transition API; verify the Tauri WebView
  supports it and keep a non-animated fallback.

## Tauri WebView

Motion is pure frontend JavaScript; it needs no Tauri plugin or Rust command.

- Animations run inside the system WebView (WKWebView/WebView2/WebKitGTK).
- Test performance in the actual desktop window, especially blur/filter, large
  lists, scroll-linked effects and layout animations.
- Background windows/tabs may throttle frame loops; `usePageInView` can pause custom
  loops.
- Reduced-motion behavior depends on the OS setting exposed to the WebView; verify
  in the target platform.
- Static assets and CSS are bundled locally; no network requirement for Motion.
- If using `AnimateView`, the View Transition API support differs by platform/WebView.

## Provider placement

If adding a root `MotionConfig`:

1. Keep `"use client"` at the provider module.
2. Place it inside `MantineProvider`/`QueryClientProvider`/`I18nextProvider` in
   `providers/app-providers.tsx`.
3. Keep the existing client bootstrap gate; do not add a second hydration boundary.
4. Verify the exported static build and the Tauri window.

## Verification

- `npm run typecheck`, `npm run lint`, `npm run build`.
- Open the exported app in a browser and in Tauri.
- Exercise mount, update, exit, scroll, reduced motion and cleanup.
- Do not claim native runtime verification from a browser-only test.
