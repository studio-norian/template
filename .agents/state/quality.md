# Quality State

Read when changing commands, tests, validators, CI or dependency/toolchain
constraints.

## Current

- Manifests and lockfiles own versions; do not duplicate a live dependency table.
- Baseline: Node.js 24.15+ (24.x; `engines` also allows 26+); Rust 1.90 minimum,
  local/CI baseline 1.100.0.
- Frontend compatibility baseline: Next.js 16 static export, React 19, Mantine 9,
  TypeScript 7 native CLI and ESLint 9; exact versions come from the manifests.
- Unit/component: Vitest, jsdom and React Testing Library; tests live in
  source-local `testing/` directories.
- ESLint project rules enforce private component ownership
  (`project/component-privacy`) and UI design-system rules
  (`project/design-system`: component styles live in imported `*.style` modules
  with no inline styles; no raw colors, raw spacing/dimension literals,
  hardcoded copy, non-Lucide icons, inline SVG or unreduced-motion imports in UI
  source, with no providerless exception).
- UI runtime verification: critical E2E journeys include axe WCAG/best-practice
  checks and narrow-width overflow assertions; `npm run ui:audit` builds a static
  export and runs a 48-capture axe/overflow/console/screenshot audit under
  ignored `.ui-audit/` (not in `check:all`). Design-review calibration uses
  seeded fixtures and `npm run score:design-review`.
- Local gate: `check:all` runs validators/regressions, unit tests, formatting, lint,
  types, Rust and critical E2E. CI `check:ci` omits E2E.
- Validation suites: `check:agents`, `test:validation`, `test:factory`,
  `test:models`, `test:template` and `test:council`; hooks generate final-tree receipts.
  Multi-commit
  change sets use one `validate:batch` gate under ADR-0003; intermediate commits reuse
  the batch receipt and the final commit receives the trailer.
- Known audit limits: the full npm audit is not clean; development
  dependency-chain findings remain.

## Browser E2E

Playwright covers Home, Items, Settings and not-found. Chromium runs in the local
gate; the full Chromium/Firefox/WebKit matrix is manual. `E2E_PORT` overrides the
default 4183 so concurrent worktrees can serve distinct previews. `@axe-core/playwright`
supplies the accessibility checks; `npm run ui:audit` provides the broader runtime
and screenshot matrix outside the gate.

## Limits

- No coverage threshold or native test runner.
- No committed pixel-baseline visual-regression snapshots exist; `ui:audit`
  captures screenshots for human or agent inspection and report comparison.
- jsdom does not prove layout, WebView, native plugins or platform storage.
- Hosted CI execution and the full multi-browser E2E suite are not verified locally.
- Calibration benchmark results are not committed; record scores per the team
  calibration process.

## Verify

- Commands: [project commands](../commands.md). Rules:
  [verification rules](../rules/verification.md).
