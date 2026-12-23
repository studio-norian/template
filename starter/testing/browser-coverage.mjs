// Keep production browser maps out of the distributable export.
import fs from "node:fs";
import path from "node:path";
import { tmpdir } from "node:os";
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { AnyMap, encodedMap } from "@jridgewell/trace-mapping";
const requireTool = createRequire(
  path.resolve(process.env.COVERAGE_TOOLS ?? ".ui-audit/tools", "package.json"),
);
const { CoverageReport } = requireTool("monocart-coverage-reports");
const dir = fs.mkdtempSync(path.join(tmpdir(), "norian-coverage-"));
const raw = path.join(dir, "raw");
const source = (file) =>
  /(?:^|\/)(app|components|config|features|lib|providers|stores|styles)\//.test(
    file,
  ) &&
  !file.includes("node_modules") &&
  /\.(?:tsx?|mjs)$/.test(file);
const report = new CoverageReport({
  outputDir: path.resolve(".ui-audit/e2e-coverage"),
  reports: ["v8", "console-summary"],
  sourceFilter: source,
});
try {
  fs.mkdirSync(raw);
  for (const file of [
    "app",
    "components",
    "config",
    "features",
    "lib",
    "providers",
    "stores",
    "styles",
    "testing",
    "public",
    "scripts/web-preview.mjs",
    "tsconfig.json",
    "package.json",
    "playwright.config.ts",
    "node_modules",
  ]) {
    fs.cpSync(file, path.join(dir, file), {
      recursive: true,
      mode: fs.constants.COPYFILE_FICLONE,
      verbatimSymlinks: true,
      filter: (f) => !f.startsWith("node_modules/.cache"),
    });
  }
  const config = fs.readFileSync("next.config.ts", "utf8");
  if (!config.includes('output: "export"'))
    throw Error("Expected static export");
  fs.writeFileSync(
    path.join(dir, "next.config.ts"),
    config.replace(
      'output: "export"',
      'productionBrowserSourceMaps:true, output:"export"',
    ),
  );
  execFileSync("npm", ["run", "test:e2e:critical"], {
    cwd: dir,
    stdio: "inherit",
    shell: process.platform === "win32",
    env: { ...process.env, TEMPLATE_COVERAGE_DIR: raw },
  });
  for (const file of fs.readdirSync(raw)) {
    const entries = JSON.parse(fs.readFileSync(path.join(raw, file), "utf8"));
    const mapped = [];
    for (const entry of entries) {
      // Chromium may release a script's source when navigating away.
      const chunk = path.basename(new URL(entry.url).pathname);
      entry.source ||= fs.readFileSync(
        path.join(dir, "out/_next/static/chunks", chunk),
        "utf8",
      );
      const name = entry.source.match(
        /\/\/# sourceMappingURL=([\w.-]+\.js\.map)\s*$/,
      )?.[1];
      if (!name) throw Error("Missing source map for " + entry.url);
      const map = JSON.parse(
        fs.readFileSync(
          path.join(dir, "out/_next/static/chunks", name),
          "utf8",
        ),
      );
      // Turbopack emits indexed maps with an empty top-level sources list.
      if (map.sections) delete map.sources;
      entry.sourceMap = encodedMap(AnyMap(map));
      if (entry.sourceMap.sources.some(source)) mapped.push(entry);
    }
    if (mapped.length) await report.add(mapped);
  }
  const result = await report.generate();
  const lines = result?.summary?.lines;
  if (!lines?.total || lines.covered / lines.total <= 0.9)
    throw Error("Expected over 90% browser line coverage");
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}
