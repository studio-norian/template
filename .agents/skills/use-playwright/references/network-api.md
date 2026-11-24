# Network, API Requests and Mocks

Sources: [network](https://playwright.dev/docs/network),
[mock APIs](https://playwright.dev/docs/mock),
[API testing](https://playwright.dev/docs/api-testing),
[Route](https://playwright.dev/docs/api/class-route).

## Choose the boundary

Use real controlled APIs/emulators for integration contracts; mock external or
unavailable services for deterministic UI branches. Assert what the application
does with success, empty, invalid, unauthorized and failed responses as applicable.
Label mock-backed coverage; it does not prove the real service works.

The template's Items feature uses localStorage, not HTTP. A route mock for an
imaginary Items endpoint would not test that feature.

## Route lifecycle

- Register routes before navigation/interaction triggers requests. Prefer
  `context.route` when all pages/popups need interception; page routes are narrower.
- URL glob matching covers the whole URL. Use a predicate or regex for method,
  query string or precise URL needs; avoid broad routes swallowing static assets.
- `route.fulfill` supplies a response without a backend; `route.abort` simulates
  network failure; `route.continue` sends to network. `route.fallback` lets other
  matching handlers run. Handlers run in reverse registration order.
- `route.fetch` obtains an upstream response before fulfillment/modification.
  That still contacts the real service; it is not an offline mock.
- Routing disables HTTP cache. Missing requests may be handled by service workers;
  `serviceWorkers: "block"` can help route-based tests but changes the boundary and
  must not be used to claim service-worker/offline correctness.
- Register `routeWebSocket` before connection creation for supported WebSocket
  mocks. Verify availability/signatures against the installed version.

```ts
// Illustrative endpoint: replace only when the application actually has this API.
await page.route("**/api/records", async (route) => {
  await route.fulfill({ status: 503, json: { error: "Unavailable" } });
});
await page.goto("/records");
await expect(page.getByRole("alert")).toContainText("Try again");
```

To observe a request, create the `waitForResponse` promise before clicking and
match URL plus method/status as needed. Assert the resulting UI too. HTTP 4xx/5xx
responses are not `requestfailed` transport events.

## HAR and APIRequestContext

Record HAR only from controlled traffic and review for credentials/data. Replay
with `routeFromHAR`; choose missing-request behavior explicitly. HAR updating
contacts the service and writes output when the context closes. Do not casually
refresh fixtures to hide an API contract change.

Use the `request` fixture for API tests and test-data setup. Assert status and
response schema/content; `response.ok()` alone is insufficient for a data contract.
Dispose manually created APIRequestContexts. `page.request`/`context.request`
share context cookies, while `request.newContext()` has independent cookie storage.
Test eventual state using bounded polling; do not repeat mutating API calls as a
generic retry strategy. Never assert CORS behavior solely with Node-side requests.
