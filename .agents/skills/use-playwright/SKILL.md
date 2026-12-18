---
name: use-playwright
description: Build, explain, debug and maintain Playwright Test and browser automation in JavaScript/TypeScript. Use for E2E configuration, locators, assertions, fixtures, authentication, API/network mocking, uploads/downloads, visual and accessibility checks, emulation, tracing, flaky tests, parallelism, CI, component stories and Android WebView verification.
---

# Use Playwright

## Responsibility

Own user journeys in real browsers. Route isolated component assertions to use-vitest.

**Acceptance.** Exercise the observable result with fresh data and inspect browser errors.

## Purpose and Scope

Create reliable tests of observable behavior using Playwright Test, or explicit
library automation when a test runner is unnecessary. Cover browser engines and
environments actually requested. Browser emulation does not establish native
device support, and a passing automated audit does not establish WCAG conformance.

This skill targets JavaScript/TypeScript. Use the official language-specific docs
for Python, Java or .NET instead of translating runner fixtures mechanically.
The in-app `browser` skill owns interactive harness browser tools; this skill owns
Playwright code, configuration and CLI workflows.

## Inputs and Prerequisites

Discover active specs in `testing/e2e/`. Reuse axe helpers in the fixture and the UI audit for responsive evidence.

- Inspect the installed package/lockfile, Node version, `playwright.config.*`, tests,
  fixtures, application start command and relevant CI workflow.
- Establish the target URL, actor, starting data, action, observable result,
  recovery cases, browser matrix and available credentials/devices.
- Read [project integration](references/project-integration.md) for this repository.
  Consult [sources](references/sources.md) when resolving APIs or version changes.
- Verify browser binaries match the installed Playwright version. Distinguish
  missing binaries/OS libraries, application startup failures and test failures.
- Reuse the current installation and fixture entry point. Optional integrations
  such as axe, a component gallery or hosted services are not installed by this skill.

## Reference Routing

| Reference                                                        | Read when                                                                           |
| ---------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| [Setup and configuration](references/setup-configuration.md)     | Browsers, projects, webServer, TypeScript, timeouts and CLI selection.              |
| [Locators and assertions](references/locators-assertions.md)     | Selecting elements, strictness, waiting, navigation and test oracles.               |
| [Interactions](references/interactions.md)                       | Forms, keyboard, frames, Shadow DOM, popups, dialogs, uploads/downloads and drag.   |
| [Fixtures and organization](references/fixtures-organization.md) | Isolation, lifecycle, typed fixtures, hooks, POMs and parametrization.              |
| [Authentication and data](references/authentication-data.md)     | storageState, roles, accounts, persisted state and setup/cleanup.                   |
| [Network and API](references/network-api.md)                     | Interception, HAR, WebSockets, service workers and APIRequestContext.               |
| [Emulation and clock](references/emulation-clock.md)             | Viewports, touch, locale, media, permissions, browser mocks and time.               |
| [Accessibility and visuals](references/accessibility-visuals.md) | Keyboard/focus, axe, ARIA snapshots, reflow and screenshot comparisons.             |
| [Debugging and reports](references/debugging-reports.md)         | Failures, traces, UI mode, codegen, console/network evidence and flakes.            |
| [Parallelism and CI](references/parallel-ci.md)                  | Workers, retries, shards, reporters, containers and artifact retention.             |
| [Library and native boundaries](references/library-native.md)    | Standalone automation, CDP, Android WebView, extensions, Electron and Tauri limits. |
| [Component testing](references/component-testing.md)             | Browser component stories, mount/gallery contracts and version-specific migrations. |
| [Project integration](references/project-integration.md)         | Repository commands, static export, Firefox fixture and verification policy.        |
| [Official sources](references/sources.md)                        | Finding exact APIs, release notes and version-matched source documentation.         |

Load only references needed by the task. Supporting paths above are skill-relative;
application/configuration paths in the guides are project-root-relative.

## Workflow

Capture comparable screenshots with deterministic data and inspect reflow at 320 CSS pixels. Keep cosmetic comparisons separate from critical journeys.

1. **Inspect:** Read the affected feature and existing tests. Reproduce a reported
   failure with the smallest relevant project/file/title filter. Inspect the trace
   before replacing selectors or extending timeouts.
2. **Choose the boundary:** Apply this repository's
   [critical E2E budget](../../rules/verification.md#critical-e2e-budget): one critical
   journey per page/screen/view, extending that journey for related regressions.
   Prefer unit/component tests for isolated logic. Use E2E for app-blocking navigation,
   persistence/data loss, critical integration or accessibility preventing completion;
   do not add E2E solely for cosmetic layout, copy or exhaustive input combinations.
   State whether endpoints are real, emulated or mocked. Do not invent a backend
   for a static application.
3. **Define the scenario:** Specify initial state, meaningful actions, expected
   user-visible outcome and cleanup. Include failure/recovery when it is the risk
   being addressed. Keep every case runnable alone and concurrently.
4. **Implement:** Use the repository's fixture exports, semantic locators and
   awaited web-first assertions. Register event waits/routes before triggering
   actions. Keep setup/teardown deterministic and artifacts test-specific.
5. **Diagnose:** Classify application, test, environment and tooling defects.
   Fix the cause rather than adding sleeps, forced clicks, broad skips, retries
   or weaker screenshot thresholds to obtain green results.
6. **Verify:** Run the relevant case and required browser matrix. Check discovery,
   exit status, teardown and reports, not just passing assertion counts. Run
   required type/lint/format checks; Playwright transpilation does not typecheck.
7. **Report:** Name changed files, commands, cases/projects, actual results,
   evidence locations, skipped coverage and blockers. Separate browser evidence
   from native IPC, physical devices, hosted execution and manual accessibility.

## Expected Output and Completion

Deliver focused tests/configuration/helpers and an evidence-based result, or a
diagnosis identifying the failure and reproduction. A successful test must assert
the requested behavior, fail for the relevant regression, use isolated state and
finish with a successful process exit including fixture teardown. Review new
visual/ARIA baselines before accepting them. Keep temporary reports out of source.

## Failure and Recovery

- **No tests found:** Inspect testDir, testMatch, filters, project dependencies
  and imports with `--list`; do not report an empty run as coverage.
- **Timeout/strictness error:** Inspect the trace's DOM, accessible names and
  actionability log; scope the locator or fix readiness in the application.
- **Fails only in parallel:** Isolate mutable data/accounts/files; distinguish
  a diagnostic `--workers=1` run from a repair.
- **Browser startup fails:** Check package/binary alignment, OS libraries and
  launch diagnostics. For this host's Firefox workaround, use the project guide.
- **Assertions pass but command fails:** Inspect global setup, worker fixtures,
  after hooks, artifact writing and teardown; preserve the nonzero result.
- **Unavailable SDK/service/credentials:** Report the exact missing prerequisite
  and retain useful traces; mocks do not substitute for unexecuted integration.

## Examples

- “Test Items persistence”: use the project fixture, create through the UI,
  reload, assert the saved record, then verify deletion survives reload.
- “Firefox is flaky”: reproduce its project, inspect launch/action/teardown
  evidence, repair isolation or readiness, and rerun the affected suite.
- “Check accessibility”: exercise keyboard and focus plus relevant themes/reflow;
  use axe only if available and report manual coverage separately.

An ordinary styling or Git-only request does not require this skill unless the
task includes Playwright verification or configuration.
