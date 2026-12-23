import { usePreferencesStore } from "@/stores/preferences";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { AppProviders } from "@/providers/app-providers";
import { HomeView, WorkspaceShell } from "@/starter/tour";
import { HomeView as Example } from "@/features/home/public";

vi.mock("next/navigation", () => ({ usePathname: () => "/" }));

test("the template preview changes language, section and the creation command without editing the product", async () => {
  const user = userEvent.setup();
  const { unmount } = render(
    <AppProviders>
      <WorkspaceShell>
        <HomeView />
      </WorkspaceShell>
    </AppProviders>,
  );
  const click = async (name: string) =>
    user.click(await screen.findByRole("button", { name }));
  await click("Show all palettes");
  expect(
    screen
      .getByRole("group", { name: "Color palettes" })
      .querySelectorAll("button"),
  ).toHaveLength(52);
  await click("Zenbones");
  await click("Show fewer");
  expect(screen.getByRole("button", { name: "Zenbones" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await click("Dracula / Alucard");
  expect(document.documentElement.dataset.palette).toBe("dracula");
  await click("Switch to dark mode");
  await click("Language");
  await user.click(await screen.findByText("Spanish"));
  expect(
    screen.queryByRole("button", { name: "Diseños" }),
  ).not.toBeInTheDocument();
  await click("Calidad");
  expect(screen.getByText("Playwright · axe")).toBeVisible();
  await click("Herramientas");
  expect(screen.getByText("SemVer")).toBeVisible();
  await click("Plataformas");
  expect(screen.getByText("Tauri 2 · Rust")).toBeVisible();
  await click("Empezar");
  expect(screen.getByText(/npm run project:init/)).toHaveTextContent(
    "--language es --palette dracula",
  );
  expect(screen.getByText("Studio Norian")).toBeVisible();
  await click("Agentes y skills");
  expect(screen.getByText(/npm run agent:context/)).toBeVisible();
  await click("Interfaz");
  expect(screen.getByRole("heading", { name: "Interfaz" })).toBeVisible();
  unmount();
  expect(document.documentElement.dataset.palette).toBeUndefined();
});

test("the generated Example keeps direct links to its features", () => {
  render(
    <AppProviders>
      <Example />
    </AppProviders>,
  );
  expect(
    screen.getAllByRole("link").map((link) => link.getAttribute("href")),
  ).toEqual(["/items", "/settings"]);
});

test("all wiki chapters stay synchronized across the desktop index and mobile selector", async () => {
  const user = userEvent.setup();
  usePreferencesStore.getState().setLanguage("en");
  document.documentElement.dataset.palette = "nord";
  const view = render(
    <AppProviders>
      <WorkspaceShell>
        <HomeView />
      </WorkspaceShell>
    </AppProviders>,
  );
  try {
    await user.click(
      screen.getByRole("button", { name: "Switch to light mode" }),
    );
    await user.click(screen.getByRole("button", { name: "Interface" }));
    expect(screen.getByText("Next.js")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Get started" }));
    const selector = screen.getByRole("combobox");
    expect(screen.getAllByRole("option")).toHaveLength(9);
    for (const option of screen.getAllByRole("option")) {
      await user.selectOptions(selector, option);
      const name = option.textContent!;
      expect(screen.getByRole("heading", { name, level: 3 })).toBeVisible();
      expect(screen.getByRole("button", { name })).toHaveAttribute(
        "aria-current",
        "page",
      );
    }
  } finally {
    view.unmount();
    expect(document.documentElement.dataset.palette).toBe("nord");
    delete document.documentElement.dataset.palette;
  }
});

test("the tour cannot silently discard palette changes without its shell", () => {
  expect(() =>
    render(
      <AppProviders>
        <HomeView />
      </AppProviders>,
    ),
  ).toThrow(/PalettePreview/);
});
