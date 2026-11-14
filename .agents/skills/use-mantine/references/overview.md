# Overview and Setup

Sources: [getting started](upstream/getting-started.md), [core](upstream/core-package.md),
[hooks](upstream/hooks-package.md), [browser support](upstream/browser-support.md),
[about](upstream/about.md), [support](upstream/support.md), [contributing](upstream/contribute.md).

Mantine supplies React UI components, hooks, forms and optional extension packages.
Use it to provide consistent tokens, accessible interaction primitives and responsive
composition; it does not supply domain persistence, authentication or a backend.

## Installation decisions

1. Inspect existing dependencies and lockfile; align all selected `@mantine/*` versions.
   Current v9 requires React 19.2+. Do not copy v9 examples into a v7/v8 installation.
2. For core UI install compatible `@mantine/core` and `@mantine/hooks`. Hooks can be used
   independently; do not invent a stylesheet for hooks or form-only logic.
3. Add `@mantine/core/styles.css` at the application root before extension CSS.
   Mount one root `MantineProvider`. Add the color-scheme script for prerendered Next.js.
4. Add only required extension packages and peers; read each setup page. For example,
   dates needs dayjs, charts needs compatible Recharts, schedule also needs dates.
5. Configure PostCSS if using Mantine mixins/functions. Plain CSS/CSS Modules works
   without that optional preset, but demo mixins do not compile themselves.
6. Follow [Next.js](nextjs.md), then verify a real styled interactive control before
   expanding the screen. Check the actual Tauri WebView in addition to a browser.

Official templates are examples of minimal setup, not an instruction to replace an
existing project. Mantine UI is a useful composition reference; adapt its API/version,
content, dependencies and accessibility. There are no official Figma/Sketch design
files according to Getting Started; linked design resources are community maintained.

## Browser/runtime contract

The consulted guide lists Chromium 108+, Firefox 101+, Safari 15.4+ as tested bases.
Specific components use newer features such as container queries; check their own
support requirements. Basic CSS syntax minima (`:where`, `@layer`) are not a promise
that every component/API works on every such browser.

Tauri uses platform WebViews, not an embedded copy of the developer's Chrome. Verify
container queries, resize/intersection observers, clipboard, fullscreen, file dialogs
and drag/drop where used. Mantine supplies no universal polyfills; inspect actual
bundler/runtime behavior instead of assuming browserslist supplies every Web API.

## Project support and upstream contributions

Use source examples and Help Center for diagnosis, then make a minimal reproduction
with exact versions if upstream assistance is needed. Read contribution workflow
before changes to Mantine itself; its monorepo scripts do not belong in this starter.
Use current official support channels from the snapshot/site. Community packages and
templates have independent maintenance and compatibility contracts.
