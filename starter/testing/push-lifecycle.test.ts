import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { storageKey } from "@/config/storage";
const device = vi.hoisted(() => ({
  platform: vi.fn(),
  androidConfigured: vi.fn(),
  supportsNotifications: vi.fn(),
  permitted: vi.fn(),
  address: vi.fn(),
  release: vi.fn(),
  listenNative: vi.fn(),
  notifyLocal: vi.fn(),
}));
const config = vi.hoisted(() => ({
  enabled: true,
  anonymous: false,
  endpoint: "https://sender.invalid",
  vapidKey: "key",
  options: { appId: "app" },
}));
const anonymousIdentity = vi.hoisted(() => vi.fn());
vi.mock("@/lib/platform/push", () => device);
vi.mock("@/lib/push/firebase", () => ({ anonymousIdentity }));
vi.mock("@/lib/push/config", async (original) => ({
  ...(await original<typeof import("@/lib/push/config")>()),
  get enabled() {
    return config.enabled;
  },
  get anonymous() {
    return config.anonymous;
  },
  get endpoint() {
    return config.endpoint;
  },
  get vapidKey() {
    return config.vapidKey;
  },
  options: config.options,
}));
const key = storageKey("push.v1");
const record = { uid: "alice", secret: "a".repeat(64), transport: "active" };
const alice = { uid: "alice", getIdToken: async () => "token" };
const message = { title: "Reminder", body: "Review", route: "/" };
const send = vi.fn(async () => Response.json({ messages: [] }));
const load = () => import("@/lib/push/client");
let stop: (() => void) | undefined;
beforeEach(() => {
  vi.resetModules();
  vi.useFakeTimers();
  vi.stubGlobal("fetch", send);
  vi.stubEnv("NEXT_PUBLIC_FIREBASE_ENABLED", "false");
  Object.assign(config, {
    enabled: true,
    anonymous: false,
    endpoint: "https://sender.invalid",
    vapidKey: "key",
  });
  device.platform.mockReturnValue("windows");
  device.androidConfigured.mockReturnValue(true);
  device.supportsNotifications.mockReturnValue(true);
  device.permitted.mockResolvedValue(true);
  device.address.mockResolvedValue({ transport: "active" });
  device.listenNative.mockResolvedValue(vi.fn());
  anonymousIdentity.mockResolvedValue(alice);
});
afterEach(() => {
  stop?.();
  stop = undefined;
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});
const settle = () => vi.advanceTimersByTimeAsync(0);
test("disabled notifications never register or ask for permission", async () => {
  config.enabled = false;
  const p = await load();
  p.setPushIdentity(null);
  stop = p.startPush(vi.fn());
  await p.enablePush();
  expect(p.snapshot()).toBe("configuration");
  await p.testLocal(message);
  expect(p.snapshot()).toBe("unsupported");
  expect(device.permitted).not.toHaveBeenCalled();
});
test("an invalid web setup blocks registration and retries pending removal safely", async () => {
  device.platform.mockReturnValue("web");
  config.vapidKey = "";
  config.endpoint = "http://invalid.example";
  const p = await load();
  localStorage.setItem(key, JSON.stringify(record));
  await p.disablePush();
  expect(p.snapshot()).toBe("pending");
  stop = p.startPush(vi.fn());
  await settle();
  expect(send).not.toHaveBeenCalled();
  localStorage.clear();
  window.dispatchEvent(new Event("online"));
  await settle();
  expect(p.snapshot()).toBe("configuration");
});
test("unavailable permissions and malformed records fail closed", async () => {
  const p = await load();
  await p.enablePush();
  expect(p.snapshot()).toBe("signIn");
  await p.testPush();
  expect(p.snapshot()).toBe("error");
  p.setPushIdentity(alice);
  device.supportsNotifications.mockReturnValue(false);
  await p.enablePush();
  expect(p.snapshot()).toBe("unsupported");
  device.supportsNotifications.mockReturnValue(true);
  for (const raw of [null, { uid: "one", secret: "bad" }]) {
    localStorage.setItem(key, JSON.stringify(raw));
    await p.disablePush();
    expect(p.snapshot()).toBe("error");
  }
  localStorage.clear();
  device.permitted.mockRejectedValue(Error("blocked"));
  await p.enablePush();
  expect(p.snapshot()).toBe("denied");
  await p.testLocal(message);
  expect(p.snapshot()).toBe("denied");
  expect(send).not.toHaveBeenCalled();
});
test("expired permissions revoke existing subscriptions before a local test", async () => {
  const p = await load();
  p.setPushIdentity(alice);
  await p.enablePush();
  await p.testLocal(message);
  expect(p.snapshot()).toBe("sent");
  device.permitted.mockResolvedValue(false);
  send.mockRejectedValueOnce(Error("offline"));
  await p.testLocal(message);
  expect(p.snapshot()).toBe("pending");
  await p.testLocal(message);
  expect(p.snapshot()).toBe("denied");
  expect(localStorage.getItem(key)).toBeNull();
});
test("an offline logout retries revocation on the next interval", async () => {
  const p = await load();
  p.setPushIdentity(alice);
  stop = p.startPush(vi.fn());
  await p.enablePush();
  send.mockRejectedValueOnce(Error("offline"));
  p.setPushIdentity(null);
  await settle();
  expect(p.snapshot()).toBe("pending");
  await vi.advanceTimersByTimeAsync(30000);
  expect(p.snapshot()).toBe("off");
  p.setPushIdentity(alice);
  await p.enablePush();
  p.setPushIdentity(null);
  await settle();
  expect(p.snapshot()).toBe("signIn");
  expect(localStorage.getItem(key)).toBeNull();
});
test("account switches never send a test to the previous registration", async () => {
  const p = await load();
  p.setPushIdentity(alice);
  await p.enablePush();
  p.setPushIdentity({ ...alice, uid: "bob" });
  await p.testPush();
  expect(p.snapshot()).toBe("signIn");
  send.mockRejectedValueOnce(Error("offline"));
  await p.enablePush();
  expect(p.snapshot()).toBe("pending");
  await p.enablePush();
  expect(p.snapshot()).toBe("enabled");
  expect(JSON.parse(localStorage.getItem(key)!)).toMatchObject({ uid: "bob" });
  stop = p.startPush(vi.fn());
  await settle();
  p.setPushIdentity(alice);
  await settle();
  expect(p.snapshot()).toBe("off");
});
test("startup waits for Firebase and refreshes a stale installation after six hours", async () => {
  vi.stubEnv("NEXT_PUBLIC_FIREBASE_ENABLED", "true");
  localStorage.setItem(key, JSON.stringify(record));
  const p = await load();
  stop = p.startPush(vi.fn());
  await settle();
  expect(send).not.toHaveBeenCalled();
  p.setPushIdentity(alice);
  await settle();
  expect(p.snapshot()).toBe("enabled");
  vi.setSystemTime(Date.now() + 7 * 3600000);
  await vi.advanceTimersByTimeAsync(30000);
  expect(send).toHaveBeenCalledTimes(2);
  device.permitted.mockResolvedValue(false);
  send.mockRejectedValueOnce(Error("offline"));
  document.dispatchEvent(new Event("visibilitychange"));
  await settle();
  expect(p.snapshot()).toBe("pending");
});
test("startup without an account drops stale registrations", async () => {
  localStorage.setItem(key, JSON.stringify(record));
  const p = await load();
  stop = p.startPush(vi.fn());
  await settle();
  expect(p.snapshot()).toBe("signIn");
  expect(localStorage.getItem(key)).toBeNull();
});
test("anonymous web enrollment requires a valid key and a resolved identity", async () => {
  config.anonymous = true;
  device.platform.mockReturnValue("web");
  const p = await load();
  anonymousIdentity.mockResolvedValueOnce(null);
  await p.enablePush();
  expect(p.snapshot()).toBe("signIn");
  await p.enablePush();
  expect(p.snapshot()).toBe("enabled");
  device.address.mockRejectedValueOnce("offline");
  await p.enablePush();
  expect(p.snapshot()).toBe("error");
});
test("stopping during subscription disposes the late listener and suppresses further refresh", async () => {
  const p = await load();
  const dispose = vi.fn();
  device.listenNative.mockResolvedValue(dispose);
  p.startPush(vi.fn())();
  await settle();
  expect(dispose).toHaveBeenCalledOnce();
  p.setPushIdentity(alice);
  expect(send).not.toHaveBeenCalled();
  device.listenNative.mockRejectedValueOnce(Error("offline"));
  stop = p.startPush(vi.fn());
  await settle();
  expect(p.snapshot()).toBe("error");
});
test("polling skips inactive transports and records owned by another user", async () => {
  const p = await load();
  stop = p.startPush(vi.fn());
  await settle();
  for (const transport of ["wns", "active"]) {
    localStorage.setItem(key, JSON.stringify({ ...record, transport }));
    await vi.advanceTimersByTimeAsync(30000);
  }
  expect(send).not.toHaveBeenCalled();
});

test("polling waits while a registration is in flight and ignores hidden tabs", async () => {
  const p = await load();
  p.setPushIdentity(alice);
  stop = p.startPush(vi.fn());
  await settle();
  const pending = Promise.withResolvers<Response>();
  send.mockReturnValueOnce(pending.promise);
  const registration = p.enablePush();
  await vi.advanceTimersByTimeAsync(30000);
  expect(p.snapshot()).toBe("busy");
  pending.resolve(Response.json({}));
  await registration;
  vi.spyOn(document, "visibilityState", "get").mockReturnValue("hidden");
  document.dispatchEvent(new Event("visibilitychange"));
  device.platform.mockReturnValue("web");
  await vi.advanceTimersByTimeAsync(30000);
  expect(send).toHaveBeenCalledOnce();
});
test("an anonymous installation is revoked on logout when Firebase owns the session", async () => {
  config.anonymous = true;
  vi.stubEnv("NEXT_PUBLIC_FIREBASE_ENABLED", "true");
  const p = await load();
  p.setPushIdentity(alice);
  await p.enablePush();
  p.setPushIdentity(null);
  stop = p.startPush(vi.fn());
  await settle();
  expect(p.snapshot()).toBe("signIn");
});

test("explicit enrolment replaces a previous account only after a successful revoke", async () => {
  const p = await load();
  localStorage.setItem(key, JSON.stringify(record));
  p.setPushIdentity({ ...alice, uid: "new" });
  await p.enablePush();
  expect(JSON.parse(localStorage.getItem(key)!)).toMatchObject({ uid: "new" });
});
