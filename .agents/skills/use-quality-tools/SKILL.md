---
name: use-quality-tools
description: Configure, run, fix and troubleshoot this repository's ESLint, Prettier, Clippy, rustfmt, TypeScript checks and agent-resource validators. Use for lint diagnostics, formatting, quality gates, tool compatibility and quality configuration maintenance.
---

# Use Quality Tools

## Responsibility

Diagnose tool output and validator logic. Delegate Git operations to use-git.

**Acceptance.** Reproduce the diagnostic and confirm a failing fixture remains detectable.

## Purpose and Scope

Maintain the quality tools actually installed or implemented in this repository.
Separate static analysis, formatting, type-checking, and structural documentation
validation. Do not present successful checks as runtime, security, or packaging tests.
This skill does not own the unit/component test runner, Git hooks or CI workflows; see
`use-vitest`, the command inventory and the quality state for those.

## Inputs and Prerequisites

- Inspect root `package.json`, `package-lock.json`, the relevant configuration,
  affected files, and the complete diagnostic before making changes.
- For Rust, inspect `src-tauri/Cargo.toml`, `Cargo.lock`, `rustfmt.toml`, the active
  toolchain (`rustup show active-toolchain`), and installed components.
- Follow the root rules index, especially verification and documentation rules.
- Determine whether the request is to inspect, repair, format, or change policy.
  Read-only checks are the starting point; write/fix commands modify source files.

## Reference Routing

| Reference | Read when |
| --- | --- |
| [ESLint](references/eslint.md) | JavaScript/TypeScript/React lint diagnostics, flat config, ignores, fixes, or dependency compatibility. |
| [Prettier](references/prettier.md) | Formatting supported frontend/configuration/documentation files, editor consistency, or ignore behavior. |
| [Clippy](references/clippy.md) | Rust lint diagnostics, targets/features, MSRV, native build failures, or lint levels. |
| [rustfmt](references/rustfmt.md) | Rust formatting, editions, configuration, macros, or stable/nightly differences. |
| [TypeScript](references/typescript.md) | Type-check failures, generated Next.js types, or TypeScript 6/7 alias compatibility. |
| [Agent validators](references/agent-validators.md) | Resource links, skill metadata, index coverage, or ADR structure. |

Load only relevant references. Links are skill-relative; commands and configuration
paths in this skill are relative to the repository root. Official sources are linked
per tool; summaries describe this project's setup, not every upstream feature.

## Workflow

Run npm run lint:css for tokens and CSS Modules alongside ESLint. Test both a rejected example and an accepted one.

1. **Inspect:** Capture the failing command, file/rule, installed versions, and
   actual coverage. Check whether a file is generated or a stored upstream example.
2. **Classify:** Route to the tool above. A formatting error is not a type error;
   a missing native SDK is not a Clippy lint. Use the diagnostic to choose the fix.
3. **Repair:** Prefer a minimal source correction. Apply scoped fixes and inspect
   their output. Change a rule only when the intended code warrants an exception;
   keep exceptions narrow and explain their reason. Preserve reference snapshots.
4. **Verify:** Run the affected check again, then required project checks. For a
   full quality request use `npm run check:quality`; separately run build/type-check
   or agent checks when the change requires them. For a change set split into multiple
   commits, run `npm run validate:batch` once on the complete staged tree; intermediate
   commits reuse the receipt and the final commit receives `Local-Validation`. The
   aggregate runs every selected check and fails on errors or warning diagnostics,
   including tools that return 0. It requires Rust/Tauri prerequisites.
5. **Report:** Name changed paths, checks actually completed, remaining diagnostics,
   excluded coverage, and environment blockers. Do not silently suppress failures.

## Expected Output and Completion

Deliver corrected code/configuration or a diagnosis grounded in actual output.
Keep scripts, root guidance, and these references synchronized when tooling changes.
Completion requires successful relevant checks or a precise unresolved blocker.
Consult version-matched official docs before upgrades; keep only available tools
in this skill's reference inventory.

## Failure and Recovery

- Dependency conflict: inspect peer ranges and lockfile; use the documented TS
  side-by-side setup instead of `--force`, `--legacy-peer-deps`, or patching packages.
- Repeated formatting changes: align local/editor tool versions and configuration;
  check formatter ownership and the ESLint/Prettier compatibility config.
- Missing Rust component: use `rustup component add clippy rustfmt` for the active
  toolchain. Missing platform prerequisites need the Tauri setup workflow.
- Broken checks after an upgrade: reproduce with locked dependencies, identify
  the changed rule/API, and revise the smallest affected configuration or source.

## Examples

- “Fix the lint failure in a React component”: load ESLint, reproduce, repair the
  relevant rule, rerun lint and required frontend checks.
- “Run all quality checks”: use the aggregate and report each completed stage;
  distinguish type-checking and agent-resource validation from the four-tool gate.
- “Change a button label”: this alone does not require loading this skill; follow
  normal feature instructions unless a quality-tool issue occurs.
