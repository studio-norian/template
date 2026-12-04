# Verification Rules

## Scope
Read before modifying or verifying code, dependencies, or application configuration.

## Command Reference

Use [Project Commands](../commands.md) for executable commands and prerequisites.
That inventory owns command descriptions; this file owns when checks are required.

## Required Checks
- For frontend changes, run type-check; its script generates Next.js declarations
  without building the app, including on a fresh checkout.
- Local `check:all` and commit hooks include `test:e2e:critical`: a fresh static export
  and the small Chromium suite. This is the sole build exception in the gate; other
  web builds and native packaging require an explicit task. Receipt-aware CI uses
  `check:ci` without E2E/export; the multi-browser E2E workflow remains manual.
  For concurrent runs/worktrees, set a distinct free `E2E_PORT` (default 4183) and never
  share another checkout's preview/export.
- For a change set that needs multiple cohesive commits, stage the complete set and run
  `npm run validate:batch` once. It runs `check:all` and writes a receipt for the final
  tree; commit the subsets without rerunning `check:all`. The final commit receives the
  `Local-Validation` trailer, and intermediate commits must be content subsets. Rerun
  `validate:batch` after any change or cancel it with `--cancel`.
- For frontend/tooling changes, run lint and formatting checks; for Rust changes,
  also run rustfmt and Clippy. Run `npm run test:unit` for application logic/component
   or test-configuration changes. For E2E changes, run `test:e2e:critical`; run the
   full `test:e2e` browser matrix only for explicitly requested cross-browser work. Report
  blockers and unverified checks explicitly.
- For validator changes, run `npm run check:agents` and `npm run test:validation`,
  including valid and invalid isolated fixtures for changed contracts. These Node.js
   scripts do not require a frontend build. See [quality state](../state/quality.md).

## Critical E2E budget

- Keep exactly one critical E2E journey per user-facing page, screen or view. Related
  modal, error and recovery states are steps of that journey, not separate cases.
  A browser matrix repeats the same journeys; it does not justify new scenarios.
- Each journey must detect a concrete high-impact failure: app boot/navigation
  blocked, essential task impossible, data lost or not persisted, critical integration
  broken, or accessibility preventing completion. Explain the risk in the test/guide.
- Do not add E2E for cosmetic layout, copy, every field/button, or logic already covered
  adequately by unit/component tests. Prefer the smallest sufficient test boundary.
- For a new view, add its one essential journey. For changes to an existing view,
  update that journey rather than adding duplicate cases or accumulating unrelated
  steps. Extra independent E2E cases require explicit user approval.
- Do not skip the local E2E gate through `CI` environment flags, stale build reuse,
  focused `.only` tests, retries or pass-with-no-tests options. Missing browser binaries
  are a prerequisite failure, not permission to bypass the suite.
