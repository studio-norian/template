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
  root.rerender(<AppProviders>Settings</AppProviders>);
  expect(push.start).toHaveBeenCalledOnce();
  root.unmount();
  expect(push.stop).toHaveBeenCalledOnce();
});
