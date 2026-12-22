import { expect, test } from "@playwright/test";
import { gzipSync } from "node:zlib";
import { readFileSync } from "node:fs";
import views from "../../config/views.json";
const maxKB = 500,
  maxMedianMs = 2000;
for (const view of views)
  test(view.path, async ({ browser }, info) => {
    const html = readFileSync(
      "out" +
        (view.id === "not-found"
          ? "/404"
          : view.path === "/"
            ? "/index"
            : view.path) +
        ".html",
      "utf8",
    );
    const scripts = new Set(
      [
        ...html.matchAll(/<script[^>]* src="(\/_next\/static\/[^"?]+\.js)/g),
      ].map((m) => m[1]),
    );
    expect(scripts.size).toBeGreaterThan(0);
    const kb =
      [...scripts].reduce(
        (n, path) => n + gzipSync(readFileSync("out" + path)).length,
        0,
      ) / 1024;
    const timings: number[] = [];
    for (let i = 0; i < 5; i++) {
      const page = await browser.newPage();
      try {
        await page.goto(view.path, { waitUntil: "commit" });
        await page.getByRole("heading", { level: 1 }).first().waitFor();
        timings.push(await page.evaluate(() => performance.now()));
      } finally {
        await page.close();
      }
    }
    const median = timings.toSorted((a, b) => a - b)[2];
    const report = { path: view.path, kb, median, timings };
    console.log(report);
    await info.attach("startup", {
      body: JSON.stringify(report),
      contentType: "application/json",
    });
    expect(kb).toBeLessThanOrEqual(maxKB);
    expect(median).toBeLessThanOrEqual(maxMedianMs);
  });
