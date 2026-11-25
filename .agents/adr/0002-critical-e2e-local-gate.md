# ADR-0002: Critical per-view E2E in the local gate

- Status: accepted
- Date: 2026-11-25
- Scope: Local commit validation, browser-test scope and receipt-aware GitHub CI
- Authority: The user explicitly requested E2E in local `npm run check:all`, limited to important app-breaking risks and one test per page, screen or view, after explaining the constraint of a free GitHub account.
- Supersedes: [ADR-0001](0001-local-validation-receipts.md)
- Superseded by: none

## Decision

Retain local-first, tree-bound hook receipts and the zero-warning requirement.
Include a small Chromium E2E suite in the complete local gate: one critical journey
per user-facing view. Its fresh static export is an explicit exception to the former
no-build gate policy. Native packages and unrelated builds remain separate tasks.

Automatic receipt-aware GitHub validation uses the explicit CI profile: the same
non-E2E checks, without browser installation or the E2E export. A matching receipt
still avoids repeated hosted validation; a missing receipt or manual CI dispatch
runs that CI profile. The separate manual browser workflow can run the same small
suite across all configured engines.

## Context

The user wants confidence against broken essential flows without a growing E2E
matrix or rapid consumption of free hosted compute. Local browser failures must
block commits, while CI must not silently acquire the local build/browser workload.

## Rationale

Fresh exports test the delivered static runtime instead of stale artifacts. A single
journey per view keeps the recurring browser workload bounded; unit/component tests
own isolated cases and cosmetic changes do not justify additional E2E tests.

## Consequences

- Local checks require installed Chromium and take longer because they export the app.
- CI success alone does not prove browser coverage; local receipts remain trusted
  assertions, not tamper-proof attestations.
- See [verification rules](../rules/verification.md) for selection criteria and
  [commands](../docs/commands.md) for profile effects and prerequisites.

## Revisit When

New critical views appear, local runtime cost becomes excessive, or collaboration
requires independently enforced hosted browser evidence.
