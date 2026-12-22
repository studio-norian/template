import { expect, test } from "@playwright/test";
for (const scheme of ["light", "dark"]) {
  for (const [id, ready] of [
    ["summary", "12 delivered"],
    ["sign-in", "Sign-in failed"],
  ]) {
    test(id + " " + scheme, async ({ page }) => {
      await page.goto(
        "/iframe.html?id=norian-journeys--" +
          id +
          "&viewMode=story&globals=scheme:" +
          scheme,
      );
      await expect(page.getByText(ready, { exact: true })).toBeVisible();
      await expect(page.locator("html")).toHaveAttribute(
        "data-mantine-color-scheme",
        scheme,
      );
      await page.evaluate(() => document.fonts.ready);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        ),
      ).toBeLessThanOrEqual(0);
      await expect(page).toHaveScreenshot(id + "-" + scheme + ".png", {
        animations: "disabled",
        fullPage: true,
        maxDiffPixelRatio: 0.001,
      });
    });
  }
}
test("Escape closes the archive dialog", async ({ page }) => {
  await page.goto("/iframe.html?id=norian-journeys--archive&viewMode=story");
  const trigger = page.getByRole("button", { name: "Archive report" });
  await trigger.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(trigger).toBeFocused();
});
for (const width of [390, 768, 1600]) {
  test("Long labels at " + width, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 900 });
    const scheme = info.project.name === "mobile" ? "dark" : "light";
    for (const id of [
      "preferences",
      "summary",
      "sign-in",
      "offline",
      "empty-period",
    ]) {
      await page.goto(
        "/iframe.html?id=norian-journeys--" +
          id +
          "&viewMode=story&globals=scheme:" +
          scheme,
      );
      await expect(page.locator("#storybook-root > div").first()).toBeVisible();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        ),
      ).toBeLessThanOrEqual(0);
    }
  });
}
