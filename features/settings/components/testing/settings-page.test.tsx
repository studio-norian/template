import { messages, resources } from "@/config/languages";
import { storageKey } from "@/config/storage";
import { afterEach, beforeEach, expect, it } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MantineProvider } from "@mantine/core";
import { I18nextProvider } from "react-i18next";
import { createTestI18n } from "@/testing/i18n";
import { LanguageSync } from "@/providers/language-sync";
import { usePreferencesStore } from "@/stores/preferences";
import { SettingsPage } from "../settings-page";

beforeEach(() => {
  usePreferencesStore.getState().resetPreferences();
  usePreferencesStore.getState().setLanguage("en");
  localStorage.clear();
});
afterEach(() => {
  document.documentElement.lang = "en";
  document.documentElement.removeAttribute("data-mantine-color-scheme");
});
function setup(scheme: "auto" | "light" | "dark" = "auto") {
  return render(
    <MantineProvider env="test" defaultColorScheme={scheme}>
      <I18nextProvider i18n={createTestI18n()}>
        <LanguageSync />
        <SettingsPage />
      </I18nextProvider>
    </MantineProvider>,
  );
}

it("changes language with the keyboard, updates document language and persists it", async () => {
  const user = userEvent.setup();
  setup();
  const language = screen.getByRole("combobox", { name: "Language" });
  await user.click(language);
  await user.keyboard("{ArrowDown}{Enter}");
  await waitFor(() => expect(document.documentElement.lang).toBe("es"));
  expect(
    screen.getByRole("heading", { name: "Configuración", level: 1 }),
  ).toBeInTheDocument();
  expect(
    JSON.parse(localStorage.getItem(storageKey("preferences"))!).state.language,
  ).toBe("es");
});

it("persists theme across remount and resets theme and layout", async () => {
  const user = userEvent.setup();
  const view = setup();
  await user.click(screen.getByLabelText("Dark", { exact: true }));
  expect(document.documentElement).toHaveAttribute(
    "data-mantine-color-scheme",
    "dark",
  );
  expect(localStorage.getItem("mantine-color-scheme-value")).toBe("dark");
  view.unmount();
  setup();
  expect(screen.getByLabelText("Dark", { exact: true })).toBeChecked();
  const sidebar = screen.getByRole("switch", {
    name: resources.en.common.settings.layout.collapseSidebar,
  });
  sidebar.focus();
  await user.keyboard(" ");
  expect(sidebar).toBeChecked();
  expect(usePreferencesStore.getState().sidebarCollapsed).toBe(true);
  await user.click(screen.getByRole("button", { name: "Reset preferences" }));
  expect(sidebar).not.toBeChecked();
  expect(
    screen.getByLabelText(messages.settings.appearance.auto, { exact: true }),
  ).toBeChecked();
  expect(localStorage.getItem("mantine-color-scheme-value")).toBeNull();
});

it("falls back to the default theme when the saved value is invalid", () => {
  localStorage.setItem("mantine-color-scheme-value", "broken");
  setup();
  expect(screen.getByLabelText("System", { exact: true })).toBeChecked();
});

it("restores the product scheme and removes the previous user override", async () => {
  const user = userEvent.setup();
  localStorage.setItem("mantine-color-scheme-value", "light");
  setup("dark");
  await user.click(screen.getByRole("button", { name: "Reset preferences" }));
  expect(
    screen.getByLabelText(messages.settings.appearance.dark, { exact: true }),
  ).toBeChecked();
  expect(localStorage.getItem("mantine-color-scheme-value")).toBeNull();
});
