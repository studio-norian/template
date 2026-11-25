# ADR-0001: Local-first validation with tree-bound CI receipts

- Status: superseded
- Date: 2026-11-13
- Scope: Commit validation, agent behavior, and GitHub Actions execution policy
- Authority: The user approved complete local hook validation including Rust, requested a local validation mark to avoid repeating checks on GitHub, and explicitly requested this accepted decision be recorded in an ADR.
- Supersedes: none
- Superseded by: [ADR-0002](0002-critical-e2e-local-gate.md)

## Decision

Run the complete validation gate locally before each commit. A failure blocks the
commit and produces no receipt. After success, the hooks attach a `Local-Validation`
trailer bound to the exact validated Git tree. GitHub checks this receipt and skips
expensive validation only when it matches the resulting tree. Missing or mismatched
receipts trigger full CI validation; manual dispatch always forces the full gate.

The user clarified that builds are command-driven tasks, outside this gate. Local
hooks and validation CI run static checks, including Rust; web exports and native
packages belong to explicit build commands or the separate manual build workflow.

## Context

The user is currently the sole developer and expects projects to use free GitHub
accounts. They explicitly prioritize saving hosted runner minutes and accept trust
in locally generated marks rather than requiring independent remote verification.
Operational details live in the [README](../../README.md#local-commits-and-continuous-integration);
agent obligations remain in the [core rules](../rules/core.md).

## Rationale

Always repeating the full gate locally and remotely was considered and rejected
for this workflow because it duplicates expensive work, particularly Rust checks.
A tree-bound receipt allows reuse without assuming that a PR head and its proposed
merge contain identical code. A lightweight GitHub job still reports check status.

## Consequences

- Hooks must be enabled per checkout; bypassing them is exceptional and requires
  explicit user authorization for agents. Agents must never fabricate receipts.
- Direct pushes to main follow the same receipt policy as PRs.
- The receipt is a trusted assertion, not tamper-proof attestation or proof of
  Linux compatibility when validation ran on another OS.
- Merges that change the tree, or lose receipts, incur full CI costs.

## Revisit When

Additional developers or untrusted contributions join, independent verification
becomes required, or platform coverage and runner-budget assumptions change.
