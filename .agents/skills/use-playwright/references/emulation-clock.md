# Emulation, Browser State and Time

Sources: [emulation](https://playwright.dev/docs/emulation),
[clock](https://playwright.dev/docs/clock),
[evaluation](https://playwright.dev/docs/evaluating),
[browser API mocks](https://playwright.dev/docs/mock-browser-apis).

## Configure before application code runs

Set locale, timezoneId, viewport, deviceScaleFactor, isMobile, hasTouch,
geolocation, permissions and media deliberately through context/project options.
Grant permissions only for the test origin when possible and confirm engine
support. Device descriptors simulate browser properties, not native OS behavior.
`isMobile` is not supported by Firefox; a small viewport is still usable there.

Use `page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" })` to test
system preferences. A persisted explicit theme may override the system preference;
test system behavior and the application's selection separately. Keep locale and
timezone controlled for date/number assertions; test translations by user-visible
names and verify document language/direction when those are requirements.

For offline tests, load necessary assets first, switch the context offline and
assert the expected recovery. This is distinct from service-worker caching and
requires actual app support. Do not expect an uncached first navigation to work.

## Clock choices

- `page.clock.setFixedTime(date)` fixes Date-derived time while timers continue;
  use it for deterministic displayed dates.
- `page.clock.install(...)` enables full clock control. Install it before app code
  creates timers; then use `pauseAt`, `fastForward`, `runFor` or `resume` as needed.
- `fastForward` models a time jump and fires due timers at most once; `runFor`
  advances through timers. Choose based on inactivity versus repeated ticks.
- Clock control affects page JavaScript, not server clocks, OS time or the test
  runner's own timeout. Keep assertions awaited and configure locale/timezone too.

## Evaluation and init scripts

Node and the page execute in separate environments. Pass serializable arguments
explicitly to `evaluate`; do not capture Node variables/imports implicitly.
Use evaluation to inspect geometry or set controlled prerequisites, not to bypass
the user interaction under test by directly calling stores or DOM click handlers.

Install API mocks with `addInitScript` before navigation when the app reads the API
early. Mock only the necessary contract and restore isolation through fresh contexts.
If using multiple init scripts, do not rely on their relative execution order.
Record relevant calls through a controlled exposed function when needed; keep a
separate real-browser integration test for behavior the mock replaces.
