import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const repo = "https://github.com/studio-norian/template";
const demo = "https://studio-norian.github.io/template/";
const target = process.argv[2];
if (!target) throw Error("Provide the wiki checkout directory");

function formatBlock(block) {
  if (block.startsWith("    "))
    return ["```bash", block.replace(/^    /gm, ""), "```"].join("\n");
  return block
    .replace(
      /(?:\.agents\/state\/native|\.agents\/commands|docs\/[\w-]+|AGENTS)\.md/g,
      (file) => `[${file}](${repo}/blob/main/${file})`,
    )
    .replace(
      /var\(--[\w-]+\)|(?<![\w-])--[\w-]+|\bmy-app\b|(?:config\/|template-sync)[\w-]*\.json|npx playwright install chromium/g,
      (code) => "`" + code + "`",
    );
}

for (const es of [false, true]) {
  const source = es ? "studio-norian.es.md" : "studio-norian.md";
  const guide = readFileSync(
    new URL("../docs/" + source, import.meta.url),
    "utf8",
  ).replaceAll("\r\n", "\n");
  const chapters = guide
    .split(/^## /m)
    .slice(1)
    .map((section) => {
      const [title, ...blocks] = section.trim().split(/\n{2,}/);
      if (!blocks.length) throw Error("Empty wiki section in " + source);
      return { title, body: blocks.map(formatBlock).join("\n\n") };
    });
  if (!chapters.length) throw Error("Missing wiki chapters in " + source);

  const links = chapters.map(
    ({ title }) => `[${title}](#${title.toLowerCase().replaceAll(" ", "-")})`,
  );
  const index = es ? "Contenido" : "Contents";
  const page = [
    "![Studio Norian · Next.js + Tauri](https://raw.githubusercontent.com/studio-norian/template/main/starter/wiki-banner.svg)",
    es
      ? `**[Abrir la demo](${demo})** · [English](${repo}/wiki) · [Código fuente](${repo})`
      : `**[Open the demo](${demo})** · [Español](${repo}/wiki/Espanol) · [Source code](${repo})`,
    es
      ? "Crea una aplicación para web, escritorio, Android e iOS desde una misma plantilla."
      : "Build a web, desktop, Android and iOS app from one template.",
    "## " + index,
    links.map((link, i) => `${i + 1}. ${link}`).join("\n"),
    ...chapters.map(
      ({ title, body }) =>
        `## ${title}\n\n${body}\n\n[↑ ${index}](#${index.toLowerCase()})`,
    ),
  ];
  writeFileSync(
    join(target, es ? "Espanol.md" : "Home.md"),
    page.join("\n\n") + "\n",
  );
}
