# Styling and Themes

Sources: [CSS](https://nextjs.org/docs/app/getting-started/css),
[CSS-in-JS](https://nextjs.org/docs/app/guides/css-in-js),
[preventing flash](https://nextjs.org/docs/app/guides/preventing-flash-before-hydration).

## Choose the existing system

Mantine owns components and tokens alongside project CSS. Reuse its layout, naming, tokens, and responsive rules.
CSS Modules (`*.module.css`) provide local class scoping when useful. Keep global
resets/tokens in the root stylesheet and avoid unrelated global selectors for a
single component. App Router permits stylesheet imports in its hierarchy, but
import permission does not mean all global CSS disappears on route changes.

Stylesheet order and chunking can differ between development and production.
Make cascade order intentional, avoid fragile import-order overrides, and verify
the production result. CSS custom properties provide a shared theme contract.
Use semantic HTML, focus-visible treatment, reduced-motion rules, and responsive
layouts rather than fixing overflow by hiding all excess content.

## Optional ecosystems

- Tailwind: inspect the installed major version and its correct PostCSS/import
  setup. The Tailwind v3 guide is for v3; do not mix it with v4 configuration.
- Sass: requires its package; modern Sass and Turbopack do not support every
  historical Webpack tilde-import convention. Read the version-matched guide.
- CSS-in-JS: verify App Router/Server Component compatibility. Runtime style
  insertion may require a client registry and `useServerInsertedHTML`; follow the
  specific supported library recipe, including streaming behavior.
- Custom PostCSS/Babel setups can alter framework defaults; inspect plugins and
  bundler support before replacing configuration.

These are options for projects that select them, not dependencies to install here
without the decision required by the architecture rules.

## Theme and hydration

Build-time markup cannot know browser storage preferences. Prefer CSS media queries
for system themes where sufficient. For persisted themes, follow a deliberate
pre-hydration strategy from the installed guide and the application's CSP. A random
`typeof window` render branch can cause mismatched initial HTML. Do not use broad
`suppressHydrationWarning` as a substitute for fixing inconsistent markup.

If Activity retains hidden routes, global selectors (including `:has`) and media
effects can still have surprising scope. Keep styles scoped and test both visible
and retained route trees. Verify keyboard focus, zoom, narrow screens, theme changes,
and navigation rather than only a static screenshot.
