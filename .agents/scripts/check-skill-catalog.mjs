import {
  files,
  read,
  exists,
  check,
  checkLinks,
  checkIndexed,
} from "./check-utils.mjs";
import {
  capabilities,
  consistency,
  coverage,
  unreachable,
} from "./skill-contract.mjs";

const mode = process.argv[2];
check("Skills " + mode, (fail) => {
  if (!["coverage", "references", "context", "consistency"].includes(mode))
    throw Error("unknown skill check");
  const pkg = JSON.parse(read("package.json"));
  const all = files(".agents/skills").filter((f) => f.endsWith(".md"));
  const entries = all.filter((f) => f.endsWith("/SKILL.md"));
  if (!entries.length) fail(".agents/skills", "empty catalog");
  if (mode === "consistency") {
    for (const issue of capabilities(
      JSON.parse(read("config/capabilities.json")),
      pkg,
      exists,
      read,
    ))
      fail("config/capabilities.json", issue);
    for (const f of all) {
      if (/use-mantine\/references\/(upstream|ui)\//.test(f)) continue;
      for (const msg of consistency(read(f), pkg)) fail(f, msg);
    }
  }
  let total = 0;
  for (const f of entries) {
    const text = read(f),
      prefix = f.slice(0, -8),
      id = f.split("/")[2];
    if (mode === "references") {
      const resources = new Map();
      for (const file of all.filter((n) => n.startsWith(prefix))) {
        const body = read(file);
        checkLinks(file, body, fail);
        resources.set(file.slice(prefix.length), body);
      }
      for (const name of unreachable(resources))
        fail(prefix + name, "unreachable from SKILL.md");
    }
    if (mode === "coverage") {
      checkIndexed(f, "Skills Index", fail, ["`" + id + "`"]);
      for (const name of coverage(text)) fail(f, "missing " + name);
    }
    if (mode === "context") {
      const words = text.trim().split(/\s+/).length;
      total += words;
      console.log(id, words, "words,", text.length, "characters");
    }
  }
  if (mode === "context")
    console.log(
      entries.length,
      "definitions,",
      total,
      "words. References are loaded separately.",
    );
});
