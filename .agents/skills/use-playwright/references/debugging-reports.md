# Debugging, Evidence and Flaky Tests

Sources: [debugging](https://playwright.dev/docs/debug),
[UI mode](https://playwright.dev/docs/test-ui-mode),
[trace viewer](https://playwright.dev/docs/trace-viewer),
[code generation](https://playwright.dev/docs/codegen),
[reporters](https://playwright.dev/docs/test-reporters).

## Reproduction workflow

1. Record the failing file/title, project, command, browser/OS, retry, error and exit
   status. Inspect setup/server output before blaming the test body.
2. Run the smallest relevant filter with the same fixture/data. Use a single worker
   diagnostically if shared-state or resource pressure is suspected.
3. Inspect the trace's action log, DOM snapshots, screenshot, network, console and
   timing. Identify the first unexpected state, not only the final timeout.
4. Repair the cause. Recheck the failed scenario and relevant matrix; use repeated
   runs only when investigating nondeterminism, not to erase a prior failure.

Commands from the project root (installed CLI required):

```sh
npm run test:e2e -- testing/e2e/customers.spec.ts --project=firefox --trace=on
npm run test:e2e -- --project=chromium --debug
npm run test:e2e -- --ui
npm run test:e2e:report
npx playwright show-trace path/to/trace.zip
```

Test commands use the configured server/build and write ignored artifacts. UI/debug
commands open interactive windows and must be closed afterward. Report/trace commands
inspect existing artifacts. `--debug` changes timing/workers; confirm fixes in the
normal mode too. Use `DEBUG=pw:browser` launch logs for browser startup issues.

## Evidence design

Use runner tracing with Playwright Test to capture test assertions; standalone
`context.tracing` records browser activity without the runner's full test metadata.
This project has zero retries and retains failure traces, so `on-first-retry` alone
would produce no trace for ordinary failures. Videos, when enabled, finalize as
contexts close; do not inspect a partially written artifact as the final result.

Use `testInfo.attach` and `testInfo.outputPath` for scoped diagnostics. Attach
relevant screenshots, API responses or application error details with suitable MIME
types. Avoid raw credentials, storageState or unrelated personal data.

Register `pageerror`, console and request/response listeners before the operation
when their events are useful. Filter expected negative-case errors explicitly;
do not suppress all diagnostics. HTTP 500 is a response, not a transport failure.

Codegen proposes interactions and locators; it is a starting point, not finished
test design. Replace incidental data/selectors, add outcome assertions and preserve
the project's fixture import. Run codegen against a controlled already-served app;
do not overwrite the existing suite with generated boilerplate.

## Flake categories

| Symptom               | Investigate                                                          |
| --------------------- | -------------------------------------------------------------------- |
| Click intercepted     | Overlay, animation, focus or application disabled/loading state.     |
| Duplicate locator     | Accessible naming and container scope; avoid arbitrary first().      |
| Passes alone          | Shared account/backend/files, race, worker fixtures or reseeding.    |
| CI-only timeout       | CPU/memory, browser/OS libraries, fonts, server startup and network. |
| Lost input after load | Hydration replacing controls or event handlers installed late.       |
| Cleanup error         | Awaited teardown, ownership, permissions and artifact lifecycle.     |
| Snapshot-only failure | Real UI change versus platform/font/media/data differences.          |

Retries classify a flaky pass; they do not repair it. Keep a concrete reproduction
and report any remaining flakiness rather than declaring an eventual pass clean.
