# Browser Component Testing

Sources: [component testing](https://playwright.dev/docs/test-components),
[mount fixture](https://playwright.dev/docs/api/class-fixtures#fixtures-mount),
[version-matched guide](https://github.com/microsoft/playwright/blob/v1.65.1/docs/src/test-components-js.md).

## Verify the version before choosing an API

The inspected 1.65.1 documentation uses `mount` from ordinary Playwright Test with
an application-owned story gallery. It states that the experimental CT packages
were removed and directs older users to migrate before upgrading beyond 1.62.
Do not install `@playwright/experimental-ct-react` from older examples or assume
JSX `mount(<Component />)` matches the installed contract. Read installed types
and the matching release guide first.

## Gallery contract

1. Create only when browser component isolation is actually needed. Keep ordinary
   logic/React interaction tests in the existing Vitest setup when it suffices.
2. The application owns a gallery page served by its own build/dev tooling. It
   exposes `window.mount(params)` and `window.unmount()` and resolves story IDs.
3. Stories render components with required providers, state and controlled props
   inside the browser. Record callbacks in observable UI/state there; Node-side
   function closures and module mocks do not automatically cross the boundary.
4. Configure a dedicated project's baseURL/server for the gallery and its tests.
   Preserve production static-export boundaries; do not accidentally ship test
   galleries/fixtures as product routes.
5. Call `mount("Component/Scenario", props)` and query the returned root locator.
   Use supported `update` for prop changes preserving state and `unmount` for
   explicit cleanup assertions. Keep each story deterministic.

The mount fixture navigates to the gallery; it does not compile components or
start a gallery on its own. Test gallery loading and provider parity before adding
component cases. Verify interactions and resulting UI rather than implementation
instances. This repository currently has Vitest components and browser E2E, not a
configured Playwright component gallery; this guide does not claim otherwise.
