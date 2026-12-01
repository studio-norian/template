import { check, files, read, checkLinks, checkIndexed, exists } from "./check-utils.mjs";

check("Agent resources", (fail) => {
  for (const required of ["AGENTS.md", "README.md"]) {
    if (!exists(required)) fail(required, "required root file is missing");
  }
  for (const file of files().filter((file) => file.endsWith(".md"))) {
    if (file.startsWith(".agents/templates/")) continue;
    checkLinks(file, read(file), fail);
    // Multiple AGENTS.md and README.md files are valid; no count restriction.
  }
  for (const file of files(".agents/rules").filter((file) => file.endsWith(".md"))) {
    checkIndexed(file, "Rules Index", fail);
  }
  for (const file of files(".agents/state").filter((file) => file.endsWith(".md"))) {
    checkIndexed(file, "State Index", fail);
  }
  for (const file of files("docs").filter((file) => file.endsWith(".md"))) {
    checkIndexed(file, "Product Docs Index", fail);
  }
  for (const file of files(".agents/skills").filter((file) => file.endsWith("/SKILL.md"))) {
    checkIndexed(file, "Skills Index", fail);
  }
});
