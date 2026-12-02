# Quality State

Read when changing commands, tests, validators, CI or dependency/toolchain
constraints.

## Current

- Manifests and lockfiles own versions; do not duplicate a live dependency table.
- Baseline: Node.js 24.15+ (24.x); Rust 1.90 minimum, local/CI baseline 1.100.0.
- Frontend: Next.js 16 static export, React 19.3, Mantine 9.8, TypeScript 7 native
  CLI and ESLint 9.
- Unit/component: Vitest, jsdom and React Testing Library; tests live in
  source-local `testing/` directories.
- Local gate: `check:all` runs validators, unit tests, formatting, lint, types,
  Rust and critical E2E. CI `check:ci` omits E2E.
- Validators: `check:agents`, `test:validation` and `test:factory`; hooks generate
  tree-bound receipts under ADR-0002.
- Known audit limits: the full npm audit is not clean; development
  dependency-chain findings remain.

## Browser E2E

Playwright covers Home, Items, Settings and not-found. Chromium runs in the local
gate; the full Chromium/Firefox/WebKit matrix is manual. `E2E_PORT` overrides the
default 4183 so concurrent worktrees can serve distinct previews.

## Limits

- No coverage threshold or native test runner.
- jsdom does not prove layout, WebView, native plugins or platform storage.
- Hosted CI and the full multi-browser E2E suite are not automatically verified.

## Verify

- Commands: [project commands](../commands.md). Rules:
  [verification rules](../rules/verification.md).
