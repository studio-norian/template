import { test, expect, vi, afterEach } from "vitest";
import { act, fireEvent, screen } from "@testing-library/react";
import { render } from "@/testing/render";
import { PushSettings } from "@/features/settings/components/push-settings";
import { messages } from "@/lib/i18n";
import {
  startPush,
  setPushIdentity,
  snapshot,
  enablePush,
  disablePush,
} from "@/lib/push/client";
import { notifyLocal } from "@/lib/platform/push";
vi.mock("@/lib/push/config", async (original) => ({
  ...(await original<typeof import("@/lib/push/config")>()),
  enabled: true,
  anonymous: false,
  endpoint: "https://sender.invalid",
}));
vi.mock("@/lib/platform/push", () => ({
  platform: () => "linux",
  androidConfigured: () => true,
  supportsNotifications: () => true,
  permitted: async () => true,
  address: async () => ({ transport: "active", token: "" }),
  release: vi.fn(),
  listenNative: async () => () => {},
  notifyLocal: vi.fn(),
}));
const user = { uid: "one", getIdToken: async () => "sample" };
const post = vi.fn(async (url: string) =>
  Response.json(
    url.endsWith("/poll") ? { messages: [{ title: "Reminder" }] } : {},
  ),
);
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  history.replaceState(null, "", "/");
});
test("preferences handle local testing, enrollment, failed revocation and retry", async () => {
  vi.stubGlobal("fetch", post);
  setPushIdentity(user);
  const stop = startPush(vi.fn());
  try {
    render(<PushSettings />);
    const labels = messages.settings.push;
    const click = async (name: string) => {
      const button = await screen.findByRole("button", { name });
      await act(async () => {
        fireEvent.click(button);
      });
    };
    await click(labels.local);
    expect(await screen.findByText(labels.localSent)).toBeVisible();
    await click(labels.enable);
    expect(await screen.findByText(labels.enabled)).toBeVisible();
    await click(labels.test);
    expect(await screen.findByText(labels.sent)).toBeVisible();
    post.mockResolvedValueOnce(new Response(null, { status: 503 }));
    await click(labels.disable);
    expect(await screen.findByText(labels.pending)).toBeVisible();
    await click(labels.retry);
    expect(await screen.findByText(labels.off)).toBeVisible();
    expect(post.mock.calls.map(([url]) => new URL(url).pathname)).toEqual([
      "/register",
      "/test",
      "/revoke",
      "/revoke",
    ]);
  } finally {
    stop();
  }
});
test("polling follows the active identity, sanitizes links and stops on teardown", async () => {
  vi.useFakeTimers();
  vi.stubGlobal("fetch", post);
  history.replaceState(null, "", "/?pushRoute=https://example.invalid");
  const open = vi.fn();
  setPushIdentity(user);
  const stop = startPush(open);
  try {
    expect(open).toHaveBeenCalledWith("/");
    expect(location.search).toBe("");
    await enablePush();
    await vi.advanceTimersByTimeAsync(30000);
    expect(notifyLocal).toHaveBeenCalledWith({ title: "Reminder" });
    post.mockResolvedValueOnce(new Response(null, { status: 401 }));
    await enablePush();
    expect(snapshot()).toBe("signIn");
    await disablePush();
    expect(snapshot()).toBe("off");
  } finally {
    stop();
  }
  const count = post.mock.calls.length;
  await vi.advanceTimersByTimeAsync(60000);
  expect(post).toHaveBeenCalledTimes(count);
});

test("settings loads optional notifications and allows retrying registration after a network failure", async () => {
  vi.stubGlobal("fetch", post);
  setPushIdentity(user);
  await disablePush();
  const { SettingsPage } =
    await import("@/features/settings/components/settings-page");
  render(<SettingsPage />);
  const labels = messages.settings.push;
  const button = await screen.findByRole(
    "button",
    { name: labels.enable },
    { timeout: 3000 },
  );
  post.mockRejectedValueOnce(Error("offline"));
  fireEvent.click(button);
  expect(
    await screen.findByRole("button", { name: labels.retry }),
  ).toBeVisible();
});
