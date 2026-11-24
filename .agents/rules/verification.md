# Verification Rules

## Scope
Read before modifying or verifying code, dependencies, or application configuration.

## Command Reference

Use [Project Commands](../docs/commands.md) for executable commands and prerequisites.
That inventory owns command descriptions; this file owns when checks are required.

## Required Checks
- For frontend changes, run type-check; its script generates Next.js declarations
  without building the app, including on a fresh checkout.
- Builds are explicit tasks: run web exports or native packaging only when requested,
  through their build commands or the manual build workflow. Do not include them in
  commit hooks, `check:all`, or validation CI. Rust checks may write compiler caches.
- For frontend/tooling changes, run lint and formatting checks; for Rust changes,
  also run rustfmt and Clippy. Run `npm run test:unit` for application logic/component
   or test-configuration changes. Run `test:e2e` for E2E changes; it explicitly builds
   the static app and stays outside the commit gate. Report
  blockers and unverified checks explicitly.
- For validator changes, run `npm run check:agents` and `npm run test:validation`,
  including valid and invalid isolated fixtures for changed contracts. These Node.js
  scripts do not require a frontend build. See [validator coverage](../docs/validators.md).
