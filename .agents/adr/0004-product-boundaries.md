# ADR-0004: Independent products and feature boundaries

- Status: accepted
- Date: 2026-12-17
- Scope: Generation, dependencies and maintenance of derived products
- Authority: The user requested implementation of all ten proposed architecture phases, including public contracts and platform-specific checks.
- Supersedes: none
- Superseded by: none

## Decision

Treat the initial demonstration as disposable. Make product identity, views and extensions product-owned. Expose stable feature entry points and reject runtime cycles. Keep the fresh Chromium journey policy and tree receipts across profiles. Validate Rust whenever native code is active.

## Context

An example can become a real product by replacing every original domain. Requiring demonstration paths indefinitely made that evolution fail unrelated skill checks. Shared files also acquired local edits during generation itself.

## Rationale

Checking example completeness at creation preserves confidence in both profiles while allowing their later divergence. Explicit public imports allow internal refactoring without distributing implementation details. A platform selection should have a corresponding verification cost.

## Consequences

- Generation and migration need their own fixtures in addition to application tests.
- New capabilities require explicit ownership and a matching validation path.

## Revisit When

Revisit if a product needs server rendering or independently deployed feature packages.
