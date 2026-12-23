import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { ReactNode } from "react";
import { PalettePreview, Tour } from "./tour";

// The wiki uses level-two headings, paragraphs and indented shell examples.
function chapters(file: string) {
  return readFileSync(join(process.cwd(), "docs", file), "utf8")
    .replaceAll("\r\n", "\n")
    .split(/^## /m)
    .slice(1)
    .map((section) => {
      const [title, ...blocks] = section.trimEnd().split(/\n{2,}/);
      return { title, blocks };
    });
}
export function HomeView() {
  return (
    <Tour
      guides={{
        en: chapters("studio-norian.md"),
        es: chapters("studio-norian.es.md"),
      }}
    />
  );
}

// Read the same catalog as project:configure at build time. The static export
// needs neither a filesystem nor an endpoint at runtime.
export function WorkspaceShell({ children }: { children: ReactNode }) {
  const css = readFileSync(join(process.cwd(), "styles/palettes.css"), "utf8");
  const palettes = [
    ...new Set(
      Array.from(
        css.matchAll(/\[data-palette="([a-z0-9-]+)"\]/g),
        (match) => match[1],
      ),
    ),
  ].sort();
  return <PalettePreview palettes={palettes}>{children}</PalettePreview>;
}
