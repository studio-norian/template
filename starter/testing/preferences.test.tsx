import { expect, test, vi } from "vitest";
import { fireEvent, screen } from "@testing-library/react";
import { render } from "@/testing/render";
import { SettingsPage } from "@/features/settings/components/settings-page";
import { usePreferencesStore } from "@/stores/preferences";
const setScheme = vi.hoisted(() => vi.fn());
vi.mock("@mantine/core", async (original) => ({
  ...(await original<typeof import("@mantine/core")>()),
  useMantineColorScheme: () => ({
    colorScheme: "auto",
    setColorScheme: setScheme,
  }),
  Select: ({ onChange }: { onChange: (value: null) => void }) => (
    <button type="button" onClick={() => onChange(null)}>
      Clear language
    </button>
  ),
  SegmentedControl: ({ onChange }: { onChange: (value: string) => void }) => (
    <button type="button" onClick={() => onChange("invalid")}>
      Invalid mode
    </button>
  ),
}));
test("clearing a language or returning an unknown appearance cannot persist invalid preferences", () => {
  const before = usePreferencesStore.getState();
  render(<SettingsPage />);
  fireEvent.click(screen.getByText("Clear language"));
  fireEvent.click(screen.getByText("Invalid mode"));
  expect(usePreferencesStore.getState()).toBe(before);
  expect(setScheme).not.toHaveBeenCalled();
});
