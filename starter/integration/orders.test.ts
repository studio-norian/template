import { afterAll, afterEach, beforeAll, expect, it } from "vitest";
import { http, HttpResponse, delay } from "msw";
import { setupServer } from "msw/node";
import { httpOrders } from "./orders";
const endpoint = "https://orders.invalid/orders";
const orders = httpOrders(endpoint);
const server = setupServer();
beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
afterAll(() => server.close());
afterEach(() => server.resetHandlers());
it("validates slow responses and strips private fields", async () => {
  server.use(
    http.get(endpoint, async () => {
      await delay(20);
      return HttpResponse.json([{ id: "1", quantity: 2, private: true }]);
    }),
  );
  await expect(orders.list()).resolves.toEqual([{ id: "1", quantity: 2 }]);
});
it("rejects malformed data", async () => {
  server.use(
    http.get(endpoint, () => HttpResponse.json([{ id: "1", quantity: -1 }])),
  );
  await expect(orders.list()).rejects.toMatchObject({ name: "ZodError" });
});
it("preserves HTTP errors", async () => {
  server.use(http.get(endpoint, () => new HttpResponse(null, { status: 403 })));
  await expect(orders.list()).rejects.toThrow("HTTP 403");
});
it("reports offline failure", async () => {
  server.use(http.get(endpoint, () => HttpResponse.error()));
  await expect(orders.list()).rejects.toThrow();
});
it("honors cancellation", async () => {
  server.use(http.get(endpoint, () => HttpResponse.json([])));
  await expect(orders.list(AbortSignal.abort())).rejects.toMatchObject({
    name: "AbortError",
  });
});
