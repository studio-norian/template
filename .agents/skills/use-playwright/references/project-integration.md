# This Repository's Playwright Integration

Read the owning [test guide](../../../docs/unit-testing.md#browser-e2e),
[command inventory](../../../docs/commands.md#browser-e2e) and
[verification rules](../../../rules/verification.md) before execution. These own
current project behavior; this reference explains how to work with it.

## Files and boundaries

- `playwright.config.ts` owns the three projects, server, artifacts and run policy.
- `testing/e2e/fixtures.ts` exports `test`/`expect`; import from it in E2E tests,
  rather than bypassing its browser launch configuration.
- `testing/e2e/app.spec.ts` contains exactly four critical journeys: Home, Items,
  Settings and Not found. Related keyboard/modal and storage recovery steps belong
  to those journeys; there are no separate cosmetic contrast/reflow cases.
- `.github/workflows/e2e.yml` is the manual hosted workflow; generated reports in
  `test-results/` and `playwright-report/` are ignored.

The server builds a fresh Next.js static export, then previews it at port 4183;
`reuseExistingServer` is false. Tests disable Firebase during that build. Keep
existing frontend/native configuration in `.env.example`/`.env.local` according to
project rules instead of adding a second environment-example file.

## Commands and effects

Run from the project root with locked dependencies installed:

| Command                                   | Effect                                                                           |
| ----------------------------------------- | -------------------------------------------------------------------------------- |
| `npm run test:e2e:install`                | Downloads the matching Chromium, Firefox and WebKit binaries.                    |
| `npm run test:e2e:install -- --with-deps` | Also installs required OS packages on supported Linux hosts.                     |
| `npm run test:e2e`                        | Builds static files, serves them, runs the configured matrix and writes reports. |
| `npm run test:e2e:critical`               | Same fresh-export lifecycle, four journeys in Chromium with one worker; local gate default. |
| `npm run test:e2e -- --project=firefox`   | Same lifecycle, limited to the named project.                                    |
| `npm run test:e2e:report`                 | Opens/serves the latest local report; stop when finished.                        |

Do not run parallel invocations against the same port/export/report directories.
Stop the checkout's dev server before the gate/export and restart it afterward if
needed. Port 4183 is shared even across isolated worktrees: serialize their E2E gates,
including commit hooks, rather than killing another run's server.
Test selection does not remove the configured build/server prerequisite. Run
typecheck, lint and formatting for changed tests; use the command inventory for
the exact commands. Local `check:all` executes critical E2E; `check:ci` and
`check:quality` do not. See the owning verification rule for the one-journey-per-view budget.
Adding a reusable project command also requires updating that inventory.

## Firefox on macOS

The fixture supplies `CFFIXED_USER_HOME` in Firefox's launch environment to avoid
accessing protected personal Firefox application data on this host. It retains
per-worker OS-created home metadata under ignored `node_modules/.cache/playwright`;
Playwright still creates disposable browser profiles. It does not change the real
home/profile or require broader filesystem permissions.

This is a local workaround documented by
[upstream issue 42768](https://github.com/microsoft/playwright/issues/42768), not a
universal Playwright requirement. macOS may prevent deleting standard folders in
that home, so do not reintroduce unconditional recursive cleanup in fixture teardown.
When changing/upgrading it, verify both launch and clean process exit. Independent
simultaneous runners would need distinct cache namespaces as well as ports/outputs.

Use the fixture callback name `provide`, not `use`, to avoid a false React Hooks
lint error. Do not suppress the hook rule across the suite.

## Native and accessibility evidence

Consult [platform verification](../../../docs/platform-compatibility.md#current-verification-status)
for dated native results. Browser tests are separate from Android WebView scripts,
iOS simulator launch, physical devices and native plugin contracts. Local test
results do not establish hosted workflow execution. Load the Firebase/Tauri/Mantine
companion skill only when changing its owned contract.
