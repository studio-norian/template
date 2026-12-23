# Quality State

Read when changing commands, tests, validators, CI or dependency/toolchain
constraints.

## Current

- Template pushes to main require receipts and distribution checks before publication. Only README and docs Markdown changes can skip product tests. Other pushes exercise generated profiles, agent routing, API fixtures, native configuration, notifications and CLI packaging. Generated products exclude both starter jobs. Hosted execution remains unverified.
- Starter-only checks include advisory Knip reports, scheduled Renovate configuration, V8 unit coverage, Storybook visual references for macOS Chromium and per-route startup budgets. See the command inventory. Native simulator OCR assumes the English starter, while desktop WebDriver requires Linux or Windows.
- Manifests and lockfiles own versions; do not duplicate a live dependency table.
- Baseline: Node.js 24.15+ (24.x; `engines` also allows 26+); Rust 1.90 minimum,
  local/CI baseline 1.100.0.
- Frontend compatibility baseline: Next.js 16 static export, React 19, Mantine 9,
  TypeScript 7 native CLI and ESLint 10. Manifests pin exact versions.
- ESLint uses the Next.js plugin directly alongside React, Hooks, import-x, JSX accessibility and TypeScript checks. Keep the Next.js plugin aligned with Next.js.
- The root manifest explicitly denies dependency lifecycle scripts for the four reviewed packages. Use the platform-specific esbuild dependency and explicit Firebase configuration. Keep optional dependencies installed.
- Unit/component: Vitest, jsdom and React Testing Library; tests live in
  source-local `testing/` directories.
- ESLint project rules enforce private component ownership
  (`project/component-privacy`) and UI design-system rules
  (`project/design-system`: component styles live in imported `*.module.css` modules
  with no inline styles; no raw colors, raw spacing/dimension literals,
  hardcoded copy, non-Lucide icons, inline SVG or unreduced-motion imports in UI
  source, with no providerless exception).
- Stylelint validates CSS Modules, product-only custom properties in styles/brand.css, semantic roles and registered breakpoints through lint:css in both gates. Browser reports include runtime style origins for review.
- UI runtime verification: critical E2E journeys include axe WCAG/best-practice
  checks and narrow-width overflow assertions; `npm run ui:audit` builds a static
  export and runs a registry-driven axe/spacing/overflow/console/screenshot audit under
  ignored `.ui-audit/` (not in `check:all`). Design-review calibration uses
  seeded fixtures and `npm run score:design-review`.
- Local gate: `check:all` runs validators/regressions, unit tests, formatting, lint,
  types, Rust for active native targets and any product E2E specs. CI `check:ci` omits E2E.
- `npm run test:starter` exercises generated Clean and Example projects and compares the historical migration with the published Git tree when both tags are available. It runs outside the local gate to avoid recursive generation.
- Skill validation checks YAML, local links, topic reachability, responsibility coverage, known conflicting guidance and module presence. Offline scenarios check routes and prerequisites. Host selection and output quality require separate observation.
- The gate runs test:validation and test:template concurrently in separate fixture directories. Both must finish successfully before delivery. The gate reports elapsed seconds and checks both output streams for warnings.
  Hooks generate receipts for the final tree. Multi-commit
  change sets use one `validate:batch` gate under ADR-0003; intermediate commits reuse
  the batch receipt and the final commit receives the trailer.
- Dependency audit results change over time. Check the current lockfile when evaluating upgrades.

## Browser E2E

No demo journeys ship with the starter, Clean or Example. Product specs under
`testing/e2e/` activate Chromium in the local gate. The full Chromium/Firefox/WebKit matrix is manual. `E2E_PORT` sets the preferred
port (default 4183). The runner selects a free loopback port and passes it to the preview and workers. `@axe-core/playwright`
supplies the accessibility checks; `npm run ui:audit` provides the broader runtime
and screenshot matrix across installed locales outside the gate.

## Limits

- Starter-only Vitest coverage requires 100% of application statements, branches, functions and lines.
  This measures application code only. Native code requires separate verification.
- No committed pixel-baseline visual-regression snapshots exist; `ui:audit`
  captures screenshots for human or agent inspection and report comparison.
- jsdom does not prove layout, WebView, native plugins or platform storage.
- Hosted CI execution and the full multi-browser E2E suite are not verified locally.
- Calibration benchmark results are not committed; record scores per the team
  calibration process.

## Verify

- Commands: [project commands](../commands.md). Rules:
  [verification rules](../rules/verification.md).
