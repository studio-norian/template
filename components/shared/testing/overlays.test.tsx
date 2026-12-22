import { screen, within } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import {
  MobileNavigation,
  ResponsiveDialog,
} from "@/components/shared/patterns";
import { render } from "@/testing/render";

it.each([MobileNavigation, ResponsiveDialog])(
  "%s keeps the page banner separate from its accessible title",
  async (Overlay) => {
    render(
      <>
        <header>Workspace</header>
        <Overlay opened onClose={vi.fn()} title="Options" closeLabel="Close">
          <button type="button">Continue</button>
        </Overlay>
      </>,
    );
    const dialog = await screen.findByRole("dialog", { name: "Options" });
    expect(screen.getAllByRole("banner", { hidden: true })).toHaveLength(1);
    expect(
      within(dialog).getByRole("heading", { name: "Options" }),
    ).toBeVisible();
    expect(within(dialog).getByRole("button", { name: "Close" })).toBeVisible();
  },
);
