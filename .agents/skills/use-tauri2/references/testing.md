# Testing Native and Frontend Behavior

Sources: [tests](https://v2.tauri.app/develop/tests/),
[mocking](https://v2.tauri.app/develop/tests/mocking/),
[WebDriver](https://v2.tauri.app/develop/tests/webdriver/).

## Select evidence by layer

- Pure Rust tests validate algorithms, validation, state transitions and persistence.
- IPC/native integration validates registration, serde, state injection and permissions.
- Frontend tests with mocks validate UI calls/states, not actual OS behavior.
- Native E2E validates WebView + Rust + platform integration in the real app.
- Installed-artifact checks validate packaging, resources, signing and launch behavior.

Follow root verification requirements. The frontend uses
[Vitest unit/component tests](../../../state/quality.md); see [native evidence and limits](../../../state/native.md) for runtime coverage.
New tools require the project decision. Use existing checks for small reversible
changes and add tests only where they meaningfully validate behavior. Native builds
run only when explicitly requested; static checks do not prove native behavior.

## Native UX runs

1. Identify the exact export, route, locale, theme, bundle ID and build mode. Record
   OS, device or simulator, WebView, CSS viewport and pixel ratio. For web-only
   derivatives, report any temporary native host separately from product support.
2. Use a disposable profile and explicit device identifier. Preserve existing
   sessions. Isolate build outputs when packaging several exports. Verify the
   running screen by a unique product record before interpreting results.
3. Exercise the same task on desktop and mobile. Save entry, recoverable error
   and completion with the selected record, scroll offset and active control.
   Capture after hydration, fonts and images settle. Compare the full device
   frame with WebView measurements. Label content-only screenshots.
4. Separate scripted DOM activation, OS input and physical interaction. Repeat
   the critical action through the OS when possible. Record timeouts and
   unsupported actions as gaps. Test restart without resetting data before
   claiming persistence. See [mobile checks](mobile.md#native-extensions-and-verification).
5. Keep probes in disposable copies. Never ship a test bridge or broaden production
   permissions. Retain sanitized evidence outside distributable sources, stop
   owned processes and remove only test-created profiles and build outputs.

## Rust and IPC

Keep pure logic testable without launching a WebView. Use the installed Tauri testing
utilities/mock runtime for command tests where appropriate; ensure test feature/API
compatibility. Verify domain errors and out-of-scope cases for changed native boundaries.
`cargo test --manifest-path src-tauri/Cargo.toml` and targeted compilation can provide
evidence, but they do not prove a release bundle can be installed or a native menu works.

## Frontend mocks

`@tauri-apps/api/mocks` provides mockIPC, mockWindows and clearMocks. Assert command
name/arguments and return shapes; model promise rejection and readiness/cleanup.
Clear mocks after each test. Event support is partial/version-sensitive; consult
shouldMockEvents and unsupported targeted emission behavior instead of assuming parity.
Mocks must not ship as a production substitute for the runtime.

## Current WebDriver choices

The consulted v2 guide recommends WebdriverIO with `@wdio/tauri-service`. Its embedded
driver provider supports Windows, Linux **and macOS**, using the documented optional
native testing plugins. Backend access/mocking/logging uses the additional integration
plugin. Do not repeat the outdated blanket statement that no Tauri E2E works on macOS.

Direct upstream `tauri-driver` with native drivers supports Windows/Linux; macOS has
no corresponding WKWebView native driver. The service's embedded route and the
CrabNebula provider are separate alternatives with their own setup/licensing. Browser
mode mocks IPC without a native app and proves a different layer.

For direct setup use WebKitWebDriver on supported Linux systems or a matching Edge
WebDriver on Windows. Read the manual, Selenium, WebdriverIO and CI guides before
configuration. Test-only embedded servers/plugins must follow the provider's release
exclusion guidance; do not expose test control in normal distributed builds.

## CI and completion

Build the target binary, supply graphical session/virtual display if required, launch
the correct driver/provider, and collect failure logs/screenshots. Await actual
readiness rather than using arbitrary sleeps. Test permission denial, multiple window
labels, cleanup, and app restart when they matter. State precisely which host/target,
provider, binary mode and scenarios were verified.
