# Verification

Sources: project verification rules, [Motion performance](https://motion.dev/docs/performance),
[Motion accessibility](https://motion.dev/docs/react-accessibility).

## Application checks

For frontend changes in this repository, run:

```sh
npm run typecheck
npm run lint
npm run build
```

For quality tooling changes, also run:

```sh
npm run check:quality
```

For native/Tauri-adjacent changes, run the applicable desktop build when
prerequisites are available:

```sh
npm run desktop:build
```

Do not claim a native interaction was verified from a browser-only test. No
JavaScript test runner is configured; do not add one solely to verify a small
animation unless the user asks.

## Motion-specific behavior

Check the actual interaction, not only compilation:

- **Mount:** initial state is applied and the enter animation reaches its target.
- **Update:** changing state retargets the animation without stale values.
- **Interrupt:** rapid hover/tap/drag/scroll changes do not leave stuck transforms.
- **Exit:** removed children remain mounted long enough for `exit` and then leave.
- **Layout:** size/position/reorder changes animate without distortion; children
  that need correction have `layout`.
- **Scroll:** triggered animations fire once/at the configured amount; linked values
  follow progress and stop observing on unmount.
- **Gestures:** keyboard/touch behavior remains usable; drag has an alternative.
- **Reduced motion:** enable the OS setting (or use `MotionConfig reducedMotion="always"`
  temporarily) and confirm large motion is removed while content remains usable.
- **Hydration:** the exported page has no React hydration errors; persisted
  preferences are applied after the client bootstrap.
- **Cleanup:** navigate away/unmount; no interval, frame loop, observer or animation
  control keeps running.
- **Performance:** test in the actual Tauri WebView with a modest window and the
  target platform; watch long tasks/paint for blur, large lists and scroll effects.

## Browser vs native

- Browser preview proves the React/CSS/DOM behavior and static export.
- Tauri dev proves the WebView runtime and IPC-adjacent integration.
- Release bundling/installation is a separate claim.
- `AnimateView`/View Transitions and reduced-motion support vary by WebView; state
  the exact platform tested.

## Completion criteria

- The requested animation is visible, interruptible and semantically accessible.
- No Motion+ imports are present for a free-package task.
- Typecheck/lint/build pass; native checks are reported separately.
- The final report lists files, API choices, checks actually run and any limitation
  (for example "browser tested, Tauri WebView not exercised").
