import { expect, test } from "./fixtures";

test("navigates exported routes and recovers from a missing route", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await page.getByRole("link", { name: "Open items", exact: true }).click();
  await expect(page).toHaveURL(/\/items$/);
  await expect(
    page.getByRole("heading", { name: "Items", exact: true }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Settings", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Settings", exact: true }),
  ).toBeVisible();
  // Let static route prefetches finish before a hard navigation tears down the document.
  await page.waitForLoadState("networkidle");
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Settings", exact: true }),
  ).toBeVisible();
  await page.waitForLoadState("networkidle");
  const response = await page.goto("/missing-e2e-route");
  expect(response?.status()).toBe(404);
  await page.getByRole("link", { name: "Back to home" }).click();
  await expect(page).toHaveURL("/");
  await expect(
    page.getByRole("heading", { name: "Welcome to your desktop template" }),
  ).toBeVisible();
  expect(errors).toEqual([]);
});

test("creates, reloads, edits, searches and deletes an item", async ({
  page,
}) => {
  await page.goto("/items");
  await expect(
    page.getByRole("heading", { name: "No items yet", level: 2 }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "New item", exact: true })
    .first()
    .click();
  await page
    .getByRole("textbox", { name: "Title", exact: true })
    .fill("Shopping");
  await page
    .getByRole("textbox", { name: "Description", exact: true })
    .fill("Milk");
  await page.getByRole("button", { name: "Create item", exact: true }).click();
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
  await page
    .getByRole("textbox", { name: "Search", exact: true })
    .fill("absent");
  await expect(page.getByText("No items match your search.")).toBeVisible();
  await page.getByRole("textbox", { name: "Search", exact: true }).fill("MILK");
  await expect(
    page.getByRole("button", { name: /Groceries.*Milk/ }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Delete", exact: true }).click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Delete item", exact: true })
    .click();
  await expect(page.getByText("No items yet", { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByText("No items yet", { exact: true })).toBeVisible();
});

test("validates by keyboard and returns focus after cancelling deletion", async ({
  page,
}) => {
  await page.goto("/items");
  await page
    .getByRole("button", { name: "New item", exact: true })
    .first()
    .click();
  await page.getByRole("button", { name: "Create item", exact: true }).click();
  const title = page.getByRole("textbox", { name: "Title", exact: true });
  await expect(title).toBeFocused();
  await expect(title).toHaveAttribute("aria-invalid", "true");
  await expect(title).toHaveAccessibleDescription("Title is required");
  await title.fill("Keyboard record");
  await title.press("Enter");
  const remove = page.getByRole("button", { name: "Delete", exact: true });
  await remove.focus();
  await remove.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Delete item", exact: true });
  await expect(dialog).toBeVisible();
  for (let i = 0; i < 4; i++) {
    await page.keyboard.press("Tab");
    await expect(dialog.locator(":focus")).toHaveCount(1);
  }
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(remove).toBeFocused();
  await expect(
    page.getByRole("button", { name: /Keyboard record/ }),
  ).toBeVisible();
});

test("persists language, theme and layout and resets preferences", async ({
  page,
}) => {
  await page.goto("/settings");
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
});

test("recovers from corrupt local data without blocking the app", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Welcome to your desktop template" }),
  ).toBeVisible();
  await page.evaluate(() => {
    localStorage.setItem("template.items", "broken JSON");
    localStorage.setItem("template.preferences", "broken JSON");
    localStorage.setItem("mantine-color-scheme-value", "invalid");
  });
  await page.goto("/items");
  await expect(page.getByText("No items yet", { exact: true })).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await page
    .getByRole("button", { name: "New item", exact: true })
    .first()
    .click();
  await page
    .getByRole("textbox", { name: "Title", exact: true })
    .fill("Recovered");
  await page.getByRole("button", { name: "Create item", exact: true }).click();
  await expect(page.getByRole("button", { name: /Recovered/ })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: /Recovered/ })).toBeVisible();
});

test("opens mobile navigation and closes it after changing routes", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page
    .getByRole("button", { name: "Open navigation", exact: true })
    .click();
  const items = page.getByRole("link", { name: "Items", exact: true });
  await expect(items).toBeInViewport();
  await items.click();
  await expect(
    page.getByRole("heading", { name: "Items", exact: true }),
  ).toBeVisible();
  await expect(items).not.toBeInViewport();
});
