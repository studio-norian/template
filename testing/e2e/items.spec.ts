import { storageKey } from "../../config/storage";
import {
  coverageCheckpoint,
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
  await coverageCheckpoint(page);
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
  // Reproduce two failed writes (the attempted save and rollback) before retrying.
  await page.evaluate((key) => {
    const original = Storage.prototype.setItem;
    let remaining = 2;
    Storage.prototype.setItem = function (name, value) {
      if (name === key && remaining-- > 0) {
        if (!remaining) Storage.prototype.setItem = original;
        throw new DOMException("Device full", "QuotaExceededError");
      }
      return original.call(this, name, value);
    };
  }, storageKey("items"));
  const title = page.getByRole("textbox", { name: "Title", exact: true });
  await title.press("Enter");
  await expect(
    page.getByText(/Changes could not be saved locally/),
  ).toBeVisible();
  await expect(title).toHaveValue("Shopping");
  await expect(
    page.getByRole("button", { name: /Shopping.*Milk/ }),
  ).toHaveCount(0);
  await title.press("Enter");
  await expect(
    page.getByRole("button", { name: /Shopping.*Milk/ }),
  ).toBeVisible();
  await expect(page.getByText("Shopping was saved locally.")).toBeVisible();
  await expectNoSeriousA11yViolations(page);
  await coverageCheckpoint(page);
  await page.reload();
  await page.getByRole("button", { name: /Shopping.*Milk/ }).click();
  await page
    .getByRole("textbox", { name: "Title", exact: true })
    .fill("Groceries");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(
    page.getByRole("button", { name: /Groceries.*Milk/ }),
  ).toBeVisible();
  await coverageCheckpoint(page);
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
  await coverageCheckpoint(page);
  await page.reload();
  await expect(page.getByText("No items yet", { exact: true })).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(
    page.getByRole("button", { name: "New item", exact: true }).first(),
  ).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await expectNoSeriousA11yViolations(page);
});
