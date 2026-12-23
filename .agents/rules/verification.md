# Verification Rules

## Scope
Read before modifying or verifying code, dependencies, or application configuration.

## Command Reference

Use [Project Commands](../commands.md) for executable commands and prerequisites.
That inventory owns command descriptions; this file owns when checks are required.

## Required Checks
- Use `npm run check:quick` for iteration. It does not replace check:all, hooks or release checks.
- Web-only profiles omit rustfmt and Clippy while preserving configuration checks. Native activation restores both Rust checks.
- For frontend changes, run `npm run typecheck`. It generates Next.js declarations
  without building the app, including on a fresh checkout.
- The starter has no E2E specs. When product specs exist under `testing/e2e/`,
  local `check:all` and commit hooks include `test:e2e:critical`: a fresh static export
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
   or test-configuration changes. For changes to active product E2E specs, run `test:e2e:critical`; run the
   full `test:e2e` browser matrix only for explicitly requested cross-browser work. Report
  blockers and unverified checks explicitly.
- For validator changes, run `npm run check:agents` and `npm run test:validation`,
  including valid and invalid isolated fixtures for changed contracts. These Node.js
   scripts do not require a frontend build. See [quality state](../state/quality.md).

## UI and UX verification

- UI-visible changes require runtime browser verification in addition to the
  automated checks above, following `.agents/rules/design-system.md` and the
  `design-ui-ux` skill. Inspect affected routes and states at 320px, 390px, 768px,
  1280px and a wide desktop in light and dark themes, exercising keyboard and
  focus behavior and long English/Spanish copy. Report what was observed and any
  unverified limitation; static review or one screenshot is not visual or
  accessibility proof.
- Run `npm run check:i18n` when user-facing copy or locales change; run
  `npm run test:e2e:critical` when an existing product journey or its behavior changes. The
  critical Chromium gate includes axe serious/critical checks per view.
- For UI-visible changes, run `npm run ui:audit` when Playwright Chromium is
  available; review spacing warnings and fix spacing blockers, serious/critical axe violations, horizontal overflow, console or
  page errors and missing captures. Cite `.ui-audit/report.md` and inspect
  affected screenshots; this audit complements, not replaces, interactive
  keyboard and state review.
- Within an existing critical journey, include observable accessibility or
  responsive checks that prevent task completion (for example focus return,
  keyboard submission, announced validation or narrow-width overflow). Do not
  add cosmetic-only assertions or separate E2E cases for layout details.

## Critical E2E budget

- E2E is optional for products. Keep one critical journey per covered view. Related
  modal, error and recovery states are steps of that journey, not separate cases.
  A browser matrix repeats the same journeys; it does not justify new scenarios.
- Each journey must detect a concrete high-impact failure: app boot/navigation
  blocked, essential task impossible, data lost or not persisted, critical integration
  broken, or accessibility preventing completion. Explain the risk in the test/guide.
- Do not add E2E for cosmetic layout, copy, every field/button, or logic already covered
  adequately by unit/component tests. Prefer the smallest sufficient test boundary.
- For a new view, use `feature:add --e2e` only for a requested product journey. For changes to an existing view,
  update that journey rather than adding duplicate cases or accumulating unrelated
  steps. Extra independent E2E cases require explicit user approval.
- Do not skip the local E2E gate through `CI` environment flags, stale build reuse,
  focused `.only` tests, retries or pass-with-no-tests options. Missing browser binaries
  are a prerequisite failure, not permission to bypass the suite.
