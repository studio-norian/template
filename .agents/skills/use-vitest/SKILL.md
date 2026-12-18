---
name: use-vitest
description: Write, review, configure and debug Vitest unit/component tests with React Testing Library, user-event and jsdom. Use for helpers, schemas, React hooks, interactions, providers, mocks, timers, isolation, flaky tests and coverage decisions in this Next.js/Tauri starter.
---

# Use Vitest

## Responsibility

Own isolated unit and component checks. Delegate browser journeys to use-playwright.

**Acceptance.** Run the focused test and confirm isolation from persisted data and shared mocks.

## Purpose and Scope

Test observable contracts with small, deterministic unit/component tests. Use the
installed Vitest runner and React Testing Library; distinguish simulated DOM evidence
from browser, native and E2E verification. This skill does not install E2E tooling.

## Inputs and Prerequisites

Inspect available source-local tests. Items fixtures exist only in Example.

- Read the source contract, nearby tests, applicable instructions, manifest/lockfile,
  `vitest.config.mts`, `testing/setup.ts` and `testing/render.tsx` (project-root paths).
- Read [project testing setup](../../state/quality.md) for placement, helpers and
  current integration. It owns project facts; this skill owns test-writing procedures.
- Determine the behavior under test, data owner, dependencies, failure states and
  smallest useful test boundary. Use existing public contracts rather than exporting
  private implementation solely to make it testable.
- Consult [official sources](references/sources.md) for version-sensitive behavior.
  Documentation was checked against Vitest 5.1.1; manifests own installed versions.

## Reference Routing

| Reference | Read when |
| --- | --- |
| [Test design and React](references/test-design.md) | Helpers, schemas, components, hooks, semantic queries and asynchronous assertions. |
| [Mocks and isolation](references/mocks-and-isolation.md) | Module spies, fake timers, globals, stores, providers and cleanup failures. |
| [Configuration and diagnostics](references/configuration.md) | Discovery, environment, aliases, flaky tests, coverage or version migration. |
| [Official sources](references/sources.md) | Verifying API behavior, provenance or updating guidance. |

Supporting paths are skill-relative. Load only the relevant guide and companion
skill: use-mantine for UI contracts; use-zustand/use-tanstack-query/use-i18next for
their state owners; use-nextjs for framework boundaries; use-quality-tools for gates.

## Workflow

1. **Inspect.** Trace the real input/output or interaction, including rejected inputs,
   async completion and cleanup. Identify which dependencies should stay real.
2. **Select.** Use a pure unit test for calculations/validation. Render the component
   for user-visible behavior; use `renderHook` for a hook's own supported contract.
   Do not replicate the same assertions at every layer.
3. **Design.** Name the behavior, prepare independent fixtures, act once and assert
   meaningful outcomes. Cover relevant success, boundary and failure cases; prefer
   table-driven tests for equivalent cases. Do not assert only that a mock was called
   if the requirement is visible recovery, persisted state or a returned value.
4. **Implement.** Follow the colocated `testing/` convention and explicit Vitest
   imports. Use the shared Mantine renderer when needed, semantic queries, awaited
   user events and controlled async dependencies. Read the isolation guide before
   introducing timers, singleton state or module mocks.
5. **Verify.** Run the applicable command from the repository root using the
   [command inventory](../../commands.md). Execute the changed tests, then the
   required suite/checks in [verification rules](../../rules/verification.md).
   Inspect failures and warnings; do not fix tests by weakening assertions or retries.
6. **Deliver.** Report behavior covered, files, actual test results and limits of
   mocks/jsdom. Keep documentation/configuration aligned if discovery or setup changes.

## Expected Output and Completion

Deliver tests that fail when the intended contract is violated and pass against the
correct implementation, with deliberate cleanup and no accidental real I/O. Review
that each assertion would catch the reported regression, not merely execute code.
Configuration changes need a representative discovery/import/render test. A green
test suite is not a type check, dependency audit or platform compatibility result.

## Failure and Recovery

- No tests: inspect configured roots, `testing/` placement and suffixes; do not enable
  pass-with-no-tests to conceal missing discovery.
- Missing provider or DOM API: use the existing wrapper/shims; distinguish a required
  behavioral fake from a layout assertion jsdom cannot support.
- Timeout or act warning: inspect awaited events, pending promises and timer mode
  before increasing a timeout. Never globally silence console output.
- Passes alone, fails in suite: audit singleton state, mock implementations, listeners,
  storage, timers and environment variables; see the isolation reference.
- Native or async Server Component requirement: report the unit-test boundary and
  route to the relevant integration/E2E work rather than claiming mocked coverage.

## Examples

- “Test failed-save recovery”: render the real form with a controlled failing adapter,
  submit through accessible controls, assert preserved input/error/retry behavior.
- “Test a public hook”: render it with fresh providers, exercise its API and cleanup,
  and assert the committed result rather than internal React state calls.
- “Change a heading color”: this skill is not needed solely because Vitest is installed.
