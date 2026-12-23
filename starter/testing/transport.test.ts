import { afterEach, expect, test, vi } from "vitest";
import { invoke, addPluginListener } from "@tauri-apps/api/core";
import * as push from "@/lib/platform/push";
import { notificationWorker } from "@/lib/push/worker";
import { anonymousIdentity } from "@/lib/push/firebase";

vi.mock("@tauri-apps/api/core", () => ({
  isTauri: () => "__PUSH_PLATFORM__" in window,
  invoke: vi.fn(),
  addPluginListener: vi.fn(),
}));
const call = vi.mocked(invoke);
const native = (value: string) => vi.stubGlobal("__PUSH_PLATFORM__", value);
afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
  vi.resetAllMocks();
});
test.each([
  ["ios", "apns-ios"],
  ["macos", "apns-macos"],
  ["android", "fcm-android"],
  ["windows", "wns"],
])("registers and releases %s tokens", async (os, transport) => {
  native(os);
  if (os === "android") {
    expect(push.androidConfigured()).toBe(false);
    await push.release("fcm-android");
    expect(call).not.toHaveBeenCalled();
    vi.stubGlobal("__PUSH_ANDROID_CONFIGURED__", true);
  }
  expect(push.androidConfigured()).toBe(true);
  call
    .mockResolvedValueOnce(false)
    .mockResolvedValueOnce("granted")
    .mockResolvedValueOnce("token");
  expect(await push.permitted(true)).toBe(true);
  const result = await push.address();
  expect(result).toEqual({ transport, token: "token" });
  await push.release(result.transport);
  expect(call).toHaveBeenLastCalledWith(
    "plugin:notifications|unregister_for_push_notifications",
    undefined,
  );
});
test("only polling hosts fall back without a token", async () => {
  native("other");
  await expect(push.permitted(true)).rejects.toThrow("unsupported");
  await expect(push.address()).rejects.toThrow("unsupported");
  native("ios");
  await expect(push.address()).rejects.toThrow("registration");
  for (const name of ["linux", "windows"]) {
    native(name);
    expect(await push.address()).toEqual({ transport: "active", token: "" });
  }
  call.mockResolvedValue(true);
  expect(await push.permitted(false)).toBe(true);
});
test("Android listener sanitizes deep links and disposes all subscriptions", async () => {
  native("android");
  const unregister = vi.fn(async () => {});
  vi.mocked(addPluginListener).mockResolvedValue({
    unregister,
  } as unknown as Awaited<ReturnType<typeof addPluginListener>>);
  call.mockResolvedValue(undefined);
  const open = vi.fn(),
    refresh = vi.fn(),
    stop = await push.listenNative(open, refresh);
  const listeners = vi.mocked(addPluginListener).mock.calls;
  listeners[0][2]({ data: { route: "https://other.invalid" } });
  expect(open).toHaveBeenCalledWith("/");
  listeners[1][2]({});
  expect(refresh).toHaveBeenCalledOnce();
  listeners[2][2]({
    source: "push",
    title: "Ready",
    extra: { route: "/settings" },
  });
  expect(call).toHaveBeenCalledWith("plugin:notifications|notify", {
    options: { title: "Ready", body: "", extra: { route: "/settings" } },
  });
  stop();
  listeners[2][2]({ source: "local", title: "Ignored" });
  call.mockRejectedValueOnce(Error("closed"));
  listeners[2][2]({ source: "push", title: "Late" });
  await Promise.resolve();
  expect(unregister).toHaveBeenCalledTimes(3);
});
test("a failed subscription unwinds the click listener", async () => {
  native("android");
  call.mockResolvedValue(undefined);
  vi.mocked(addPluginListener).mockRejectedValue(Error("unavailable"));
  await expect(push.listenNative(vi.fn(), vi.fn())).rejects.toThrow(
    "unavailable",
  );
  expect(call).toHaveBeenCalledWith(
    "plugin:notifications|set_click_listener_active",
    { active: false },
  );
});
function browser(registration: object) {
  vi.stubGlobal("isSecureContext", true);
  vi.stubGlobal("PushManager", class {});
  vi.stubGlobal("navigator", {
    serviceWorker: { register: vi.fn(async () => registration) },
  });
}
test("web notifications require a gesture and use a local worker without a remote adapter", async () => {
  const showNotification = vi.fn(),
    requestPermission = vi.fn(async () => "granted");
  browser({ active: true, showNotification });
  vi.stubGlobal("Notification", { permission: "default", requestPermission });
  expect(await push.permitted(false)).toBe(false);
  expect(requestPermission).not.toHaveBeenCalled();
  expect(await push.permitted(true)).toBe(true);
  vi.stubGlobal("Notification", { permission: "granted", requestPermission });
  expect(await push.permitted(false)).toBe(true);
  await push.notifyLocal({ title: "Ready", body: "Now", route: "/settings" });
  expect(showNotification).toHaveBeenCalledWith("Ready", {
    body: "Now",
    data: { route: "/settings" },
  });
  await expect(push.address()).rejects.toThrow("Disabled");
  await expect(anonymousIdentity()).rejects.toThrow("Disabled");
  await push.release("fcm-web");
  (await push.listenNative(vi.fn(), vi.fn()))();
});
test.each(["activated", "redundant", "timeout"])(
  "worker installation handles %s",
  async (state) => {
    vi.useFakeTimers();
    const worker = Object.assign(new EventTarget(), { state: "installing" });
    const registration = { waiting: worker };
    browser(registration);
    const result = notificationWorker();
    const check =
      state === "activated"
        ? expect(result).resolves.toBe(registration)
        : expect(result).rejects.toThrow(/worker/);
    await vi.advanceTimersByTimeAsync(0);
    worker.state = state;
    worker.dispatchEvent(new Event("statechange"));
    await vi.advanceTimersByTimeAsync(15000);
    await check;
  },
);

test("registration with no active or pending worker returns control to the browser", async () => {
  browser({});
  expect(await notificationWorker()).toEqual({});
});
test("native teardown tolerates listeners already removed by the host", async () => {
  native("ios");
  const unregister = vi.fn().mockRejectedValue(Error("closed"));
  vi.mocked(addPluginListener).mockResolvedValue({
    unregister,
  } as unknown as Awaited<ReturnType<typeof addPluginListener>>);
  call.mockResolvedValueOnce(undefined).mockRejectedValueOnce(Error("closed"));
  const stop = await push.listenNative(vi.fn(), vi.fn());
  stop();
  expect(unregister).toHaveBeenCalledOnce();
});

test("a native host without a platform identifier fails safely", () => {
  vi.stubGlobal("__PUSH_PLATFORM__", undefined);
  expect(push.platform()).toBe("unknown");
});
