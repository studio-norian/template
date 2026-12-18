import { chromium } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
const [baseline, current, option, ...pair] = process.argv.slice(2);
if (
  !baseline ||
  !current ||
  (option !== undefined && (option !== "--pair" || pair.length !== 2))
)
  throw Error("Supply BASELINE CURRENT [--pair LANGUAGE:STATE LANGUAGE:STATE]");
const snapshots = [baseline, current].map((dir, index) => {
  const report = JSON.parse(fs.readFileSync(path.join(dir, "report.json")));
  if (report.failures.length || !report.results.length)
    throw Error("Incomplete audit " + dir);
  const files = new Map();
  for (const row of report.results) {
    if (option && pair[index] !== row.language + ":" + row.state) continue;
    const name = path.basename(row.screenshot);
    const key = option ? [row.theme, row.width, row.height].join("-") : name;
    if (files.has(key)) throw Error("Duplicate audit entry " + key);
    files.set(key, path.join(dir, "screenshots", name));
  }
  if (!files.size) throw Error("No audit entries for " + pair[index]);
  if (option)
    for (const theme of report.themes)
      for (const viewport of report.viewports) {
        const key = [theme, viewport.width, viewport.height].join("-");
        if (!files.has(key)) throw Error("Missing audit entry " + key);
      }
  return files;
});
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  const changes = [];
  for (const file of new Set(snapshots.flatMap((m) => Array.from(m.keys())))) {
    if (!snapshots.every((m) => m.has(file))) {
      changes.push({ file, change: "missing counterpart" });
      continue;
    }
    const images = snapshots.map((m) =>
      fs.readFileSync(m.get(file)).toString("base64"),
    );
    if (!option && images[0] === images[1]) continue;
    const diff = await page.evaluate(async (sources) => {
      const [a, b] = await Promise.all(
        sources.map(async (src) => {
          const image = new Image();
          image.src = "data:image/png;base64," + src;
          await image.decode();
          const canvas = document.createElement("canvas");
          canvas.width = image.width;
          canvas.height = image.height;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(image, 0, 0);
          return ctx.getImageData(0, 0, image.width, image.height);
        }),
      );
      // Align at the top left. Extra rows count as differences without rescaling either image.
      const width = Math.min(a.width, b.width),
        height = Math.min(a.height, b.height);
      const union = a.width * a.height + b.width * b.height - width * height;
      const left = new Uint32Array(a.data.buffer),
        right = new Uint32Array(b.data.buffer);
      let equal = 0;
      for (let y = 0; y < height; y++)
        for (let x = 0; x < width; x++)
          if (left[y * a.width + x] === right[y * b.width + x]) equal++;
      return {
        change: union - equal,
        totalPixels: union,
        baseline: [a.width, a.height],
        current: [b.width, b.height],
      };
    }, images);
    if (option) changes.push({ file, ...diff });
    else if (diff.change)
      changes.push({
        file,
        change:
          diff.baseline.join() === diff.current.join()
            ? diff.change
            : "dimensions",
      });
  }
  console.log(JSON.stringify(changes, null, 2));
  if (changes.some((row) => row.change !== 0)) process.exitCode = 1;
} finally {
  await browser.close();
}
