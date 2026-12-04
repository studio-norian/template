# ADR-0003: Batch local validation for multi-commit changes

- Status: accepted
- Date: 2026-12-03
- Scope: Local commit validation, tree-bound receipts and multi-commit delivery
- Authority: The user explicitly requested one `check:all` run for a change set split into multiple commits instead of rerunning the gate per commit.
- Supersedes: none
- Superseded by: none

## Decision

Validate a multi-commit change set once on its complete final tree. The local
`validate:batch` command runs `check:all`, then writes a local receipt for that tree.
Intermediate commits may reuse the receipt only when the complete working tree still
matches the validated tree and each commit contains only content that survives unchanged
into it. The final commit receives the tree-bound `Local-Validation` trailer; intermediate
commits do not. The factory seeds the same receipt from the verifier's latest exact-tree
gate check capture instead of rerunning `check:all`.

## Context

ADR-0002 retained local-first, tree-bound receipts and a zero-warning gate. Running the
complete gate for every cohesive commit repeats expensive browser, Rust and unit checks
without increasing confidence in the final tree. The final tree is the artifact CI and
integration verify; intermediate commits must already contain only reviewed content.

## Rationale

The complete staged tree is the correct validation boundary for a change set. A batch
receipt preserves the existing trust model while making the final tree the single
validated identity. Content-subset checks prevent an intermediate commit from carrying
unreviewed versions that a later commit replaces. CI still requires a matching receipt on
the final commit or PR merge tree, so a non-fast-forward merge that changes the tree
still runs hosted checks.

## Consequences

- Intermediate commits have no individual receipt; a failure found later returns the
  change set to repair and requires a fresh batch validation.
- Any file change, index change or unrelated work invalidates the batch; rerun
  `validate:batch` or cancel it.
- The batch receipt is a local trusted assertion, not a tamper-proof attestation.
- Factory delivery uses the verifier's gate capture as the single validation; the
  publisher must not rerun `check:all` per commit.

## Revisit When

The final-tree integration model changes, CI stops matching receipts against the final
tree, or the batch receipt trust model becomes insufficient.
