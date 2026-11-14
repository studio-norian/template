# AnimateView and React View Transitions

Source: [AnimateView](https://motion.dev/docs/react-animate-view),
[JavaScript view animations](https://motion.dev/docs/animate-view).

## Requirements

- `AnimateView` requires React and React DOM 19.3 or later. This repository uses
  React 19.3.1.
- Import from the separate entry point:

```tsx
import { AnimateView } from "motion/react-animate-view"
```

- It is built on the browser View Transition API and Motion's mini `animate`.
- Browser/WebView support is required. Treat it as progressive enhancement and
  provide a normal non-animated fallback where unsupported.
- It was previously Motion+; current docs state it no longer requires a Motion+
  membership. Verify the installed package version/licensing before relying on it.

## Enter/exit

```tsx
import { startTransition, useState } from "react"
import { AnimateView } from "motion/react-animate-view"

const [show, setShow] = useState(true)

<button onClick={() => startTransition(() => setShow(!show))}>
  Toggle
</button>

{show && (
  <AnimateView>
    <div className="box" />
  </AnimateView>
)}
```

State changes that should trigger a view transition must be wrapped in
`startTransition`.

## Transition configuration

```tsx
<AnimateView transition={{ duration: 0.3, ease: "easeOut" }}>
  <div />
</AnimateView>
```

- `enter`, `exit`, `share`, `update` each accept values and a transition.
- Use Motion's `spring` with `type: spring`.
- `transition.layout` controls size/position changes separately.
- Setting custom enter/exit values disables the default crossfade unless you also
  include `opacity`.
- `update` animates content/style changes and can animate reorder-like updates.

## Shared elements

Two `AnimateView` components with the same `name` animate between each other when
one exits and one enters in the same transition:

```tsx
<AnimateView name="card"><div className="card" /></AnimateView>
<AnimateView name="card"><div className="detail" /></AnimateView>
```

More than one element with the same name before/after the transition causes failure.
Configure the enter transition/share behavior on the entering element.

## Transition types

React `addTransitionType` can label a transition (for example `"next"`/`"prev"`).
`enter`/`exit`/`share`/`update` can be functions receiving the active type list:

```tsx
<AnimateView
  exit={(types) => ({ x: types.includes("prev") ? 100 : -100 })}
  enter={(types) => ({ x: [types.includes("next") ? 100 : -100, 0] })}
/>
```

## Suspense

Wrap a Suspense boundary in `AnimateView` to crossfade content and fallback.

## When to use it

Use `AnimateView` for page-level or view-level transitions, shared element
navigation and Suspense fallbacks. For continuously interruptible app UI, lists,
gestures and layout changes, prefer `layout`, `AnimatePresence` and variants.

## Verification

- Check support in the actual Tauri WebView/macOS WebKit version.
- Confirm keyboard/focus behavior survives the transition.
- Confirm a non-animated fallback remains usable when the API is unavailable.
- Do not claim cross-platform WebView support without target testing.
