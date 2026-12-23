import { storageKey } from "../../config/storage";
import {
  expect,
  expectNoHorizontalOverflow,
  expectNoSeriousA11yViolations,
  test,
  waitForDialogTransition,
} from "./fixtures";

test("Items: recovers storage and persists create, edit and delete", async ({
  page,
}) => {
  await page.goto("/items");
  await expect(
    page.getByRole("heading", { name: "Items", exact: true }),
  ).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await page.evaluate(
    (key) => localStorage.setItem(key, "broken JSON"),
    storageKey("items"),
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
  await expectNoSeriousA11yViolations(page);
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
  await expect(page.getByText("Shopping was saved locally.")).toBeVisible();
  await expectNoSeriousA11yViolations(page);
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
  await page.setViewportSize({ width: 320, height: 700 });
  const create = page
    .getByRole("button", { name: "New item", exact: true })
    .first();
  const back = page.getByRole("button", { name: "Back to list" });
  await create.press("Enter");
  await expect(
    page.getByRole("textbox", { name: "Title", exact: true }),
  ).toBeFocused();
  await back.press("Enter");
  await expect(create).toBeFocused();
  const row = page.getByRole("button", { name: /Groceries.*Milk/ });
  await row.press("Enter");
  await expectNoHorizontalOverflow(page);
  await back.press("Enter");
  await expect(row).toBeFocused();
  await expect(
    page.getByRole("textbox", { name: "Search", exact: true }),
  ).toHaveValue("MILK");
  await page.setViewportSize({ width: 1280, height: 800 });
  await row.click();
  const remove = page.getByRole("button", { name: "Delete", exact: true });
  await remove.focus();
  await remove.press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await waitForDialogTransition(dialog);
  await expect(dialog.getByRole("banner")).toHaveCount(0);
  await expectNoSeriousA11yViolations(page);
  await expect(dialog).toHaveCSS("opacity", "1");
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });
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
