# Fixtures, Isolation and Organization

Sources: [fixtures](https://playwright.dev/docs/test-fixtures),
[isolation](https://playwright.dev/docs/browser-contexts),
[POM](https://playwright.dev/docs/pom),
[parametrization](https://playwright.dev/docs/test-parameterize),
[annotations](https://playwright.dev/docs/test-annotations).

## Scope and lifecycle

- The built-in browser is shared within a worker. Context/page are isolated per
  test. Do not share a page via beforeAll for otherwise independent tests.
- Test-scoped fixtures may depend on worker fixtures; worker fixtures cannot
  depend on test-scoped fixtures. Use the second `extend` generic for worker types.
- A fixture sets up before `await provide(value)` and tears down afterward.
  Dependency fixtures outlive their dependents; nonautomatic fixtures are lazy.
  Use `try/finally` where owned resources need unconditional cleanup.
- `{ auto: true }` fixtures run without being requested; reserve them for genuinely
  universal setup/evidence. Separate expensive worker setup from per-test state.
- Hooks may rerun in replacement workers after failures. Setup must tolerate that;
  shared mutable globals are not cross-worker coordination.

Example extending the repository fixture without losing its Firefox behavior:

```ts
import { test as base, expect } from "./fixtures";

export const test = base.extend<{ preferencesReady: void }>({
  preferencesReady: async ({ page }, provide) => {
    await page.goto("/settings");
    await expect(
      page.getByRole("radiogroup", { name: "Appearance" }),
    ).toBeVisible();
    await provide();
  },
});
```

A test must request `preferencesReady` to activate this fixture. The callback is
named `provide` because this repository's React Hooks lint rule treats a function
called `use` as a hook. This is a local naming convention, not a Playwright API change.

## Organize for readable failure evidence

Use focused scenario files and `test.step` for meaningful phases. Parametrize
explicit cases with unique descriptive names; place hooks at the intended scope,
not accidentally inside a loop that registers them repeatedly.

Introduce a page object when repeated domain operations justify it. Store locators,
not stale handles; accept Page explicitly, avoid hidden global pages and waits.
Keep important assertions visible in the test or in clearly named assertion helpers.
Do not build generic selector engines or wrappers around every Playwright method.

Use `test.skip`, `fixme`, `fail` and tags only for a specific documented condition.
An expected failure is not a successful feature test. Never leave `test.only` in
delivered tests. Do not weaken `forbidOnly` to make CI pass.
