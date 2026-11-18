# Verification, Testing, and Accessibility

Sources: [testing](https://nextjs.org/docs/app/guides/testing),
[accessibility](https://nextjs.org/docs/architecture/accessibility),
[production](https://nextjs.org/docs/app/guides/production-checklist).

## Choose meaningful checks

Follow root verification rules. `npm run typecheck` generates framework types without
a build, including on a fresh checkout. ESLint and Node-based tooling regression
tests and [Vitest unit/component tests](../../../docs/unit-testing.md) are configured;
E2E suites are pending. Builds are explicit
tasks outside hooks and validation CI.
Do not claim `next build` performed linting, and do not add a test framework without
the decision required by project rules.

For documentation-only changes run resource checks and review references. For code,
test behavior proportional to the change: exported routing, user interaction,
mutation/error recovery, identity isolation, or cache invalidation as applicable.

## Test tool routing

- Playwright: browser E2E across routes, interactions, and production builds.
- Cypress: E2E/component testing with the documented setup and limitations.
- Vitest: unit/component tests for supported synchronous/client code; async Server
  Components are not directly supported by the consulted guide, so use E2E for those.
- Jest with `next/jest`: framework-aware transforms, styles/assets mocks, and
  environment setup; check current async Server Component limitations.

Reuse existing configuration, mocks, and scripts. Do not equate a mocked router
unit test with proof that export artifacts or real navigation work. Run production
E2E when prerendering, prefetch, image delivery, or server cache behavior matters.

## Route verification matrix

1. Direct URL, refresh, internal Link, and browser back/forward.
2. Known/unknown dynamic paths and query values.
3. Pending, empty, error, retry, and successful states.
4. Slow/offline responses where the task affects network interaction.
5. Separate sessions/tenants when authentication or cached private data changes.
6. Static export assets and desktop-only functionality in their actual runtimes.

Cache Components can retain hidden page DOM; select visible content deliberately.
Avoid brittle sleeps and assertions based solely on element presence. A screenshot
verifies appearance at one moment, not keyboard use or persistence after navigation.

## Accessibility

Use semantic landmarks/headings, native controls, labels, useful alt text, and
visible focus. Ensure error messages and pending state are perceivable without
relying only on color. Route announcements use document title/headings; provide
meaningful route titles. Check keyboard traversal, dialogs/focus return, zoom,
contrast, reduced motion, and small viewports for the affected UI.

Framework accessibility features are a baseline, not proof that custom UI is usable.
Report actual checks and blocked runtime coverage distinctly from static review.
