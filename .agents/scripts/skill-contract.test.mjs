import { test } from "node:test";
import assert from "node:assert/strict";
import {
  parseMetadata,
  consistency,
  coverage,
  capabilities,
  unreachable,
} from "./skill-contract.mjs";
import { read, exists, files } from "./check-utils.mjs";

test("metadata rejects malformed YAML, duplicate fields and ambiguous flags", () => {
  const header = (extra) => "---\nname: example\n" + extra + "\n---\n";
  for (const invalid of [
    "description: visual work: colors",
    "description: x\nname: y",
    "description: false",
    "description: [one]",
    "description: valid\nmetadata: true",
    "description: x\nmetadata:\n  opencode/autoinvoke: false\ndisable-model-invocation: true",
  ])
    assert.throws(() => parseMetadata(header(invalid), "example"));
  assert.equal(
    parseMetadata(header('description: "visual work: colors"'), "example").name,
    "example",
  );
});
test("resources require a reachable path, including nested topics", () => {
  const graph = new Map([
    ["SKILL.md", "[index](references/index.md)"],
    ["references/index.md", "[topic](topic.md#more)"],
    ["references/topic.md", ""],
    ["lost.md", ""],
  ]);
  assert.deepEqual(unreachable(graph), ["lost.md"]);
  assert.ok(coverage("## Workflow\nDo work.").includes("Acceptance"));
});
test("contradictions, missing scripts and optional modules are detected", () => {
  const pkg = { scripts: { "test:unit": "vitest run" }, dependencies: {} };
  assert.equal(
    consistency(
      "npm run bad\nNo test runner configured.\n`desktop:build` for release",
      pkg,
    ).length,
    3,
  );
  assert.ok(
    consistency("This starter does not have a\ntest runner configured.", pkg)
      .length,
  );
  const clean = { mode: "clean", firebase: false, sqlite: false };
  const readFiles = (f) =>
    f.endsWith(".toml") ? "default = []" : '{"permissions":[]}';
  assert.ok(
    capabilities({ ...clean, sqlite: true }, pkg, () => false, readFiles)
      .length,
  );
  assert.deepEqual(
    capabilities(clean, pkg, () => false),
    [],
  );
  assert.deepEqual(capabilities(clean, pkg, (p) => p === "features/items"), []);
  assert.ok(
    capabilities({ ...clean, firebase: true }, pkg, () => false).length,
  );
});
test("all advertised definitions have distinct descriptions and a complete procedure", () => {
  const descriptions = new Set();
  for (const file of files(".agents/skills").filter((f) =>
    f.endsWith("/SKILL.md"),
  )) {
    const body = read(file),
      { description } = parseMetadata(body, file.split("/")[2]);
    assert.ok(!descriptions.has(description), file);
    descriptions.add(description);
    assert.deepEqual(coverage(body), [], file);
  }
});
const scenarios = [
  ["Manage login, session expiry and sign out.", "use-authentication", "config/capabilities.json", /account switching exposes no previous user data/],
  ["Handle imports, exports and file picker permissions.", "use-file-management", "config/capabilities.json", /invalid input leaves existing files intact/],
  ["Design accessible charts and comparable metrics.", "use-data-visualization", "config/capabilities.json", /the same comparison is possible without color or a pointer/],
  ["Evaluate upgrades and remove unused dependencies safely.", "use-dependency-management", "config/capabilities.json", /each affected profile builds with a consistent lockfile/],
  ["Verify installed Tauri flows on devices and desktop WebViews.", "use-native-testing", "config/capabilities.json", /device evidence distinguishes installed builds from browser emulation/],
  ["Instrument errors and performance with privacy controls.", "use-observability", "config/capabilities.json", /a secret marker in a nested error never reaches the sink/],
  ["Queue offline writes and reconcile conflicts after reconnect.", "use-offline-first", "config/capabilities.json", /replaying an acknowledged operation cannot duplicate it/],
  ["Validate remote API contracts and map transport failures.", "use-api-contracts", "config/capabilities.json", /malformed payloads never enter the cache/],
["Apply Norian tokens, component variants and CSS Modules across products.", "use-design-system", "docs/norian-design.md", /Norian/],
["Critique rendered UI independently and verify fixes after implementation.", "design-review", "docs/norian-design.md", /Norian/],
["Compare alternative layouts before implementing a new product or major redesign.", "design-proposal", "docs/norian-design.md", /Norian/],
["Define a visual identity for a new product or a major repositioning.", "design-direction", "docs/norian-design.md", /Norian/],
  [
    "Audit scope and metadata",
    "make-skill",
    ".agents/templates/skill.md",
    /unrelated request/,
  ],
  [
    "Resolve competing actions",
    "how-design",
    ".agents/skills/how-design/references/hierarchy.md",
    /hierarchy/,
  ],
  [
    "Change a button color",
    "design-ui-ux",
    "styles/theme.ts",
    /Spacing or component change/,
  ],
  [
    "Diagnose broken links",
    "use-quality-tools",
    ".agents/scripts/check-agent-resources.mjs",
    /validator/,
  ],
  ["Inspect staged paths", "use-git", ".agents/rules/core.md", /status/],
  ["Create a static route", "use-nextjs", "next.config.ts", /direct load/],
  [
    "Check a plugin boundary",
    "use-tauri2",
    "src-tauri/Cargo.toml",
    /capabilities/,
  ],
  ["Apply a theme token", "use-mantine", "styles/theme.ts", /theme/],
  [
    "Label an icon button",
    "use-lucide-icons",
    "styles/theme.ts",
    /accessible name/,
  ],
  ["Check a wire payload", "use-specta", "src-tauri/Cargo.toml", /adoption/],
  [
    "Invalidate a cache entry",
    "use-tanstack-query",
    "lib/query/client.ts",
    /invalidation/,
  ],
  ["Reject malformed input", "use-zod", "package.json", /invalid/],
  ["Test an isolated control", "use-vitest", "testing/render.tsx", /isolation/],
  ["Version a product", "use-semver", "config/app.json", /project:version/],
  ["Generate a product", "use-template", "template-sync.json", /baseline/],
  ["Create customers", "create-feature", "config/navigation.ts", /journey/],
  [
    "Migrate old preferences",
    "use-data-persistence",
    "config/storage.ts",
    /rollback/,
  ],
  [
    "Review native access",
    "use-app-security",
    "src-tauri/capabilities/default.json",
    /denied/,
  ],
  [
    "Assess focus recovery",
    "use-accessibility",
    "testing/e2e/fixtures.ts",
    /keyboard/,
  ],
  ["Profile startup", "use-performance", "next.config.ts", /median/],
  ["Translate a label", "use-i18next", "config/languages.ts", /language/i],
  ["Validate a draft", "use-react-hook-form", "testing/render.tsx", /use-zod/],
  [
    "Animate a dialog",
    "use-motion",
    ".agents/rules/verification.md",
    /reduced.motion/i,
  ],
  ["Restore a preference", "use-zustand", "config/storage.ts", /hydration/i],
  [
    "Exercise browser navigation",
    "use-playwright",
    "testing/e2e/fixtures.ts",
    /journey/i,
  ],
  ["Check optional Firebase", "use-firebase", "config/capabilities.json", /omitted/i],
];
test("scenario ownership covers every indexed skill", () => {
  const owners = scenarios.map((s) => s[1]).sort();
  const ids = files(".agents/skills")
    .filter((f) => f.endsWith("/SKILL.md") && !f.startsWith(".agents/skills/app-"))
    .map((f) => f.split("/")[2])
    .sort();
  assert.deepEqual(owners, ids);
});
for (const [task, owner, dependency, proof] of scenarios) {
  test(task, () => {
    assert.ok(exists(dependency));
    const route = ".agents/skills/" + owner + "/SKILL.md";
    assert.ok(read("AGENTS.md").includes("](" + route + ")"));
    assert.match(read(route), proof);
  });
}
