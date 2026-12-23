import { expect, test, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import Root from "@/app/layout";
import { WorkspaceShell } from "@/components/layout/workspace-shell";
import { AppProviders } from "@/providers/app-providers";
import { productDesign } from "@/styles/style-profiles";
import { theme } from "@/styles/theme";
vi.mock("next/navigation", () => ({ usePathname: () => "/" }));
vi.mock("@/config/brand.json", async (original) => ({
  default: {
    ...(await original<{ default: typeof import("@/config/brand.json") }>())
      .default,
    showLogo: true,
    scheme: "dark",
    palette: "nord",
  },
}));
vi.mock("@/config/design.json", () => ({
  default: {
    profile: "professional",
    navigation: "compact",
    density: "compact",
    radius: "xs",
    motion: "none",
    typography: "serif",
    appearance: "auto",
  },
}));
test("custom brand and compact navigation survive static rendering and hydration", async () => {
  const media = window.matchMedia;
  vi.spyOn(window, "matchMedia").mockImplementation((query) => ({
    ...media(query),
    matches: true,
  }));
  expect(renderToStaticMarkup(<Root>Page</Root>)).toContain(
    'data-palette="nord"',
  );
  expect(productDesign.navigation).toBe("compact");
  expect(theme.defaultRadius).toBe("xs");
  expect(theme.fontFamily).toMatch(/Georgia/);
  const view = render(
    <AppProviders>
      <WorkspaceShell>Content</WorkspaceShell>
    </AppProviders>,
  );
  await waitFor(() => expect(screen.getByText("Content")).toBeVisible());
  expect(view.container.querySelectorAll("img")).toHaveLength(2);
});
