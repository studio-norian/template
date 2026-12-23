import { expect, test, vi } from "vitest";
import { render, waitFor } from "@testing-library/react";
import { AppProviders } from "@/providers/app-providers";

const push = vi.hoisted(() => ({ start: vi.fn(), stop: vi.fn() }));
vi.mock("@/lib/push/config", () => ({ enabled: true }));
vi.mock("@/lib/push/client", () => ({ startPush: push.start }));

test("starts optional notifications once and releases them with the app", async () => {
  push.start.mockReturnValue(push.stop);
  const root = render(<AppProviders>Workspace</AppProviders>);
  await waitFor(() => expect(push.start).toHaveBeenCalledOnce());
  push.start.mock.calls[0][0]("#notifications");
  expect(location.hash).toBe("#notifications");
  history.replaceState(null, "", "/");
  root.rerender(<AppProviders>Settings</AppProviders>);
  expect(push.start).toHaveBeenCalledOnce();
  root.unmount();
  expect(push.stop).toHaveBeenCalledOnce();
});

test("unmounting before push has loaded prevents subscription", async () => {
  const view = render(<AppProviders>Temporary</AppProviders>);
  view.unmount();
  await vi.dynamicImportSettled();
  expect(push.start).not.toHaveBeenCalled();
});
