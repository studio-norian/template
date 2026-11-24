import { expect, test } from "./fixtures";

for (const scheme of ["light", "dark"] as const) {
  test(`secondary text contrast and named controls in ${scheme} mode`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto("/settings");
    await expect(
      page.getByRole("heading", { name: "Settings", exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("radiogroup", { name: "Appearance" }),
    ).toBeVisible();
    const ratios = await page.locator("main p").evaluateAll((elements) => {
      const luminance = (color: string) => {
        const channels = color
          .match(/[\d.]+/g)!
          .slice(0, 3)
          .map(Number)
          .map((value) => {
            const channel = value / 255;
            return channel <= 0.04045
              ? channel / 12.92
              : ((channel + 0.055) / 1.055) ** 2.4;
          });
        return (
          channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722
        );
      };
      return elements.map((element) => {
        let surface: Element | null = element;
        while (
          surface &&
          ["rgba(0, 0, 0, 0)", "transparent"].includes(
            getComputedStyle(surface).backgroundColor,
          )
        )
          surface = surface.parentElement;
        const foreground = luminance(getComputedStyle(element).color);
        const background = luminance(
          surface
            ? getComputedStyle(surface).backgroundColor
            : "rgb(255, 255, 255)",
        );
        return {
          text: element.textContent,
          ratio:
            (Math.max(foreground, background) + 0.05) /
            (Math.min(foreground, background) + 0.05),
        };
      });
    });
    expect(ratios.length).toBeGreaterThan(0);
    for (const result of ratios)
      expect(result.ratio, result.text ?? "paragraph").toBeGreaterThanOrEqual(
        4.5,
      );
  });
}

for (const route of ["/", "/items", "/settings"]) {
  test(`reflows ${route} at 320px and with enlarged text`, async ({
    page,
  }, testInfo) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(route);
    await expect(page.locator("main h1")).toBeVisible();
    await expect
      .poll(() =>
        page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      )
      .toBe(true);
    await testInfo.attach("narrow", {
      body: await page.screenshot({ fullPage: true }),
      contentType: "image/png",
    });
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.addStyleTag({ content: "html { font-size: 200%; }" });
    await expect(page.locator("main h1")).toBeVisible();
    await expect
      .poll(() =>
        page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      )
      .toBe(true);
    await testInfo.attach("enlarged-text", {
      body: await page.screenshot({ fullPage: true }),
      contentType: "image/png",
    });
  });
}
