import { resources, defaultLanguage, messages } from "../../config/languages";
import { initialScheme } from "../../styles/brand";
import { storageKey, themeKey } from "../../config/storage";
import {
  coverageCheckpoint,
  expect,
  expectNoHorizontalOverflow,
  expectNoSeriousA11yViolations,
  test,
  waitForDialogTransition,
} from "./fixtures";

// One critical journey per view. Extend its steps for related critical regressions;
// isolated validation details belong in unit/component tests, not extra E2E cases.
test("Home: boots and reaches the app through mobile navigation", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: resources.en.common.home.title }),
  ).toBeVisible();
  await expectNoHorizontalOverflow(page);
  // Keep the header usable before navigating away from a narrow viewport.
  const root = page.locator("html");
  const current = await root.getAttribute("data-mantine-color-scheme");
  const controls = resources.en.common.common;
  const toggle = (dark: boolean) =>
    page.getByRole("button", {
      name: dark ? controls.switchToLight : controls.switchToDark,
    });
  await toggle(current === "dark").click();
  await expect(root).toHaveAttribute(
    "data-mantine-color-scheme",
    current === "dark" ? "light" : "dark",
  );
  await toggle(current !== "dark").click();
  await expect(root).toHaveAttribute("data-mantine-color-scheme", current!);
  const language = (label: string) =>
    page.getByRole("button", { name: label, exact: true });
  await language(resources.en.common.settings.language.title).click();
  await page
    .getByText(resources.en.common.settings.language.spanish, { exact: true })
    .click();
  await expect(root).toHaveAttribute("lang", "es");
  await language(resources.es.common.settings.language.title).click();
  await page
    .getByText(resources.es.common.settings.language.english, { exact: true })
    .click();
  await expect(root).toHaveAttribute("lang", "en");
  const trigger = page.getByRole("button", {
    name: resources.en.common.nav.openNavigation,
    exact: true,
  });
  await trigger.press("Enter");
  const drawer = page.getByRole("dialog");
  await expect(drawer).toBeVisible();
  await expect(drawer.getByRole("banner")).toHaveCount(0);
  await expect(
    drawer.getByRole("button", {
      name: resources.en.common.nav.closeNavigation,
    }),
  ).toBeVisible();
  await expect(
    drawer.getByRole("link", { name: resources.en.common.nav.home }),
  ).toBeInViewport({ ratio: 1 });
  await waitForDialogTransition(drawer);
  await expectNoSeriousA11yViolations(page);
  await page.keyboard.press("Escape");
  await drawer.waitFor({ state: "hidden" });
  await expect(trigger).toBeFocused();
  await trigger.click();
  // Firefox can crash when Playwright and axe both resolve the same live
  // dialog's name. Check the name on this second opening before navigating.
  await expect(drawer).toHaveAccessibleName(resources.en.common.nav.primary);
  const settings = page
    .getByRole("navigation")
    .getByRole("link", { name: "Settings", exact: true });
  await expect(settings).toBeInViewport();
  await settings.click();
  await expect(
    page.getByRole("heading", { name: "Settings", exact: true }),
  ).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await drawer.waitFor({ state: "detached" });
  await expectNoSeriousA11yViolations(page);
  expect(errors).toEqual([]);
});

test("Not found: returns to a usable Home instead of trapping the user", async ({
  page,
}) => {
  const response = await page.goto("/missing-e2e-route");
  expect(response?.status()).toBe(404);
  await expect(
    page.getByRole("heading", { name: resources.en.common.notFound.title }),
  ).toBeVisible();
  await coverageCheckpoint(page);
  await page.getByRole("link", { name: "Back to home" }).click();
  await expect(page).toHaveURL("/");
  await expect(
    page.getByRole("heading", { name: resources.en.common.home.title }),
  ).toBeVisible();
  await expectNoSeriousA11yViolations(page);
});

test("Settings: persists preferences and can reset them after reload", async ({
  page,
}) => {
  await page.goto("/settings");
  await expect(
    page.getByRole("heading", { name: "Settings", exact: true }),
  ).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await page.evaluate(
    ({ key, theme }) => {
      localStorage.setItem(key, "broken JSON");
      localStorage.setItem(theme, "invalid");
    },
    { key: storageKey("preferences"), theme: themeKey },
  );
  const other = defaultLanguage === "en" ? "es" : "en";
  await coverageCheckpoint(page);
  await page.reload();
  await expect(
    page.getByRole("heading", { name: messages.settings.title, exact: true }),
  ).toBeVisible();
  await page
    .getByText(messages.settings.appearance.dark, { exact: true })
    .click();
  await page
    .getByRole("switch", { name: messages.settings.layout.collapseSidebar })
    .check();
  await page
    .getByRole("combobox", {
      name: messages.settings.language.title,
      exact: true,
    })
    .click();
  await page
    .getByRole("option", {
      name: messages.settings.language[other === "es" ? "spanish" : "english"],
      exact: true,
    })
    .click();
  await expect(page.locator("html")).toHaveAttribute("lang", other);
  await coverageCheckpoint(page);
  await page.reload();
  await expect(
    page.getByRole("heading", {
      name: resources[other].common.settings.title,
      exact: true,
    }),
  ).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute(
    "data-mantine-color-scheme",
    "dark",
  );
  await expect(page.getByRole("switch")).toBeChecked();
  await page
    .getByRole("button", {
      name: resources[other].common.settings.reset.action,
      exact: true,
    })
    .click();
  await expect(
    page.getByRole("heading", { name: messages.settings.title, exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("switch")).not.toBeChecked();
  await expect(
    page.getByRole("radio", {
      name: messages.settings.appearance[initialScheme],
      exact: true,
    }),
  ).toBeChecked();
  await expect
    .poll(() => page.evaluate((key) => localStorage.getItem(key), themeKey))
    .toBeNull();
  await coverageCheckpoint(page);
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", defaultLanguage);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(
    page.getByRole("heading", { name: messages.settings.title, exact: true }),
  ).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await expectNoSeriousA11yViolations(page);
});
