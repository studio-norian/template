import {
  expect,
  expectNoHorizontalOverflow,
  expectNoSeriousA11yViolations,
  test,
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
    page.getByRole("heading", { name: "Welcome to your desktop template" }),
  ).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await page.getByRole("link", { name: "Open items", exact: true }).click();
  await expect(page).toHaveURL(/\/items$/);
  await expect(
    page.getByRole("heading", { name: "Items", exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Open navigation", exact: true })
    .click();
  const settings = page.getByRole("link", { name: "Settings", exact: true });
  await expect(settings).toBeInViewport();
  await settings.click();
  await expect(
    page.getByRole("heading", { name: "Settings", exact: true }),
  ).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await expectNoSeriousA11yViolations(page);
  await expect(settings).not.toBeInViewport();
  expect(errors).toEqual([]);
});

test("Not found: returns to a usable Home instead of trapping the user", async ({
  page,
}) => {
  const response = await page.goto("/missing-e2e-route");
  expect(response?.status()).toBe(404);
  await page.getByRole("link", { name: "Back to home" }).click();
  await expect(page).toHaveURL("/");
  await expect(
    page.getByRole("heading", { name: "Welcome to your desktop template" }),
  ).toBeVisible();
  await expectNoSeriousA11yViolations(page);
});

test("Items: recovers storage and persists create, edit and delete", async ({
  page,
}) => {
  await page.goto("/items");
  await expect(
    page.getByRole("heading", { name: "Items", exact: true }),
  ).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await page.evaluate(() =>
    localStorage.setItem("template.items", "broken JSON"),
  );
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "No items yet", level: 2 }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "New item", exact: true })
    .first()
    .click();
  await page.getByRole("button", { name: "Create item", exact: true }).click();
  await expect(
    page.getByRole("textbox", { name: "Title", exact: true }),
  ).toBeFocused();
  await expect(
    page.getByRole("textbox", { name: "Title", exact: true }),
  ).toHaveAttribute("aria-invalid", "true");
  await page
    .getByRole("textbox", { name: "Title", exact: true })
    .fill("Shopping");
  await page
    .getByRole("textbox", { name: "Description", exact: true })
    .fill("Milk");
  await page
    .getByRole("textbox", { name: "Title", exact: true })
    .press("Enter");
  await expect(
    page.getByRole("button", { name: /Shopping.*Milk/ }),
  ).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: /Shopping.*Milk/ }).click();
  await page
    .getByRole("textbox", { name: "Title", exact: true })
    .fill("Groceries");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(
    page.getByRole("button", { name: /Groceries.*Milk/ }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("button", { name: /Groceries.*Milk/ }),
  ).toBeVisible();
  await page
    .getByRole("textbox", { name: "Search", exact: true })
    .fill("absent");
  await expect(page.getByText("No items match your search.")).toBeVisible();
  await page.getByRole("textbox", { name: "Search", exact: true }).fill("MILK");
  await expect(
    page.getByRole("button", { name: /Groceries.*Milk/ }),
  ).toBeVisible();
  await page.getByRole("button", { name: /Groceries.*Milk/ }).click();
  const remove = page.getByRole("button", { name: "Delete", exact: true });
  await remove.focus();
  await remove.press("Enter");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await expect(remove).toBeFocused();
  await expect(
    page.getByRole("button", { name: /Groceries.*Milk/ }),
  ).toBeVisible();
  await remove.click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Delete item", exact: true })
    .click();
  await expect(page.getByText("No items yet", { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByText("No items yet", { exact: true })).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(
    page.getByRole("button", { name: "New item", exact: true }).first(),
  ).toBeVisible();
  await expectNoHorizontalOverflow(page);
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
  await page.evaluate(() => {
    localStorage.setItem("template.preferences", "broken JSON");
    localStorage.setItem("mantine-color-scheme-value", "invalid");
  });
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Settings", exact: true }),
  ).toBeVisible();
  await page.getByText("Dark", { exact: true }).click();
  await page.getByRole("switch", { name: "Collapse sidebar" }).check();
  await page.getByRole("combobox", { name: "Language", exact: true }).click();
  await page.getByRole("option", { name: "Spanish", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Configuración", exact: true }),
  ).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute(
    "data-mantine-color-scheme",
    "dark",
  );
  await expect(page.getByRole("switch")).toBeChecked();
  await page
    .getByRole("button", { name: "Restablecer preferencias", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Settings", exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("switch")).not.toBeChecked();
  await expect(
    page.getByRole("radio", { name: "System", exact: true }),
  ).toBeChecked();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(
    page.getByRole("heading", { name: "Settings", exact: true }),
  ).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await expectNoSeriousA11yViolations(page);
});
