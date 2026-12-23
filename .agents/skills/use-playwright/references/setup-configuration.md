# Setup and Configuration

Sources: [configuration](https://playwright.dev/docs/test-configuration),
[projects](https://playwright.dev/docs/test-projects),
[web server](https://playwright.dev/docs/test-webserver),
[browsers](https://playwright.dev/docs/browsers),
[timeouts](https://playwright.dev/docs/test-timeouts),
[TypeScript](https://playwright.dev/docs/test-typescript).

## Choose configuration deliberately

- Keep runner options (`testDir`, `workers`, `retries`, `reporter`, `timeout`,
  `fullyParallel`, `projects`, `webServer`) at the appropriate runner/project
  level; browser/context options belong under `use`.
- Define projects for actual browser/device/configuration coverage. Spread a device
  descriptor before overriding viewport, locale or other values.
- Use `baseURL` for relative navigation and request URLs. URL path resolution
  follows URL semantics; a leading slash resets to the origin root.
- Prefer setup projects with `dependencies` for setup visible in reports/traces.
  A dependency failure prevents dependent projects running. `--no-deps` bypasses
  that setup and is not equivalent coverage.
- Bound server startup, test, assertion and whole-run time separately. Typical
  defaults are 30s/test and 5s/assertion; inspect actual config. Fixture setup and
  beforeEach consume test time; teardown/afterEach have a separate shared budget.
  Raising a timeout requires evidence of legitimate latency.

## Browser/server lifecycle

Install binaries for the locked version with the project's install command.
On Linux, `--with-deps` also installs OS prerequisites and needs appropriate host
permissions. System Chrome/Edge channels differ from bundled Chromium; do not
assume arbitrary `executablePath` browsers are compatible. Playwright WebKit is
not an installation of Safari, and its Firefox binary includes required patches.

Use `webServer.url` to check startup readiness and inspect its logs on failure.
`reuseExistingServer: true` can accidentally test stale code; this repository
requires a fresh export with `false`. A listening HTTP endpoint alone does not
prove the application UI is ready: assert meaningful page state too.
Set environment on the process that consumes it. Build-time public variables
must reach the frontend build, not merely the browser test process.

## Select and inspect tests

From the project root, after dependencies exist:

```sh
npm run test:e2e -- --list
npm run test:e2e -- testing/e2e/customers.spec.ts --project=firefox
npm run test:e2e -- --grep "persists preferences" --project=chromium
```

`--list` is discovery only. The other commands build and run according to the
existing configuration and write ignored reports. File arguments are filters;
quote regex/shell-special text. Do not introduce npm aliases merely for filtering.

Playwright transforms TypeScript but does not typecheck it. Run this project's
`npm run typecheck` separately; preserve its TypeScript toolchain. Use installed
docs for supported tsconfig resolution/options before adding a test tsconfig.
