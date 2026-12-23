"use client";

import {
  createContext,
  use,
  useEffect,
  useState,
  useRef,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import { useComputedColorScheme, useMantineColorScheme } from "@mantine/core";
import { useSessionStorage } from "@mantine/hooks";
import {
  BookOpen,
  Box,
  Check,
  ChevronDown,
  Database,
  Layers,
  MonitorSmartphone,
  Moon,
  Palette,
  ShieldCheck,
  Sun,
  Wrench,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { storageKey } from "@/config/storage";
import { useHydrated } from "@/lib/use-hydrated";
import { WorkspaceShell as Shell } from "@/components/layout/workspace-shell";
import { LanguageMenu } from "@/components/layout/language-menu";
import { uiTokens } from "@/styles/theme";
import brand from "@/config/brand.json";
import { areas, copy } from "./content";

import css from "./tour.module.css";
const names: Record<string, string> = {
  default: "Norian",
  "rose-pine": "Rosé Pine",
  nightfox: "Nightfox / Dayfox",
  "nightfox-dawn": "Nightfox / Dawnfox",
  dracula: "Dracula / Alucard",
  "vscode-modern": "VS Code Modern",
  one: "One Light / One Dark",
  github: "GitHub",
  papercolor: "PaperColor",
  modus: "Modus Operandi / Vivendi",
  quiet: "Quiet Light / Quiet Dark",
  "night-owl": "Night Owl / Light Owl",
};
const studio = "Studio Norian";
const icons = [Palette, Box, Database, MonitorSmartphone, ShieldCheck, Wrench];
const highlights = [
  "default",
  "catppuccin",
  "nord",
  "dracula",
  "solarized",
  "rose-pine",
  "tokyo-night",
  "gruvbox",
  "everforest",
  "kanagawa",
  "ayu",
  "one",
];
const iconSize = uiTokens.icons.action;
function Gallery({
  labels: c,
  mode,
}: {
  labels: typeof copy.en;
  mode: "dark" | "light";
}) {
  const [expanded, setExpanded] = useState(false);
  const { palette, save, palettes } = usePreview();
  const all = [
    ...highlights,
    ...palettes.filter((name) => !highlights.includes(name)),
  ];
  const shown = expanded
    ? all
    : highlights.includes(palette)
      ? highlights
      : [...highlights.slice(0, -1), palette];
  return (
    <>
      <div role="group" aria-label={c.palette} className={css.grid}>
        {shown.map((id) => {
          const selected = id === palette;
          const label =
            names[id] ??
            id
              .split("-")
              .map((w) => w[0].toUpperCase() + w.slice(1))
              .join(" ");
          return (
            <button
              type="button"
              key={id}
              aria-pressed={selected}
              onClick={() => save(id)}
              className={css.choice}
            >
              <span
                className={css.strip}
                data-swatch=""
                data-palette={id}
                data-mantine-color-scheme="dark"
                aria-hidden="true"
              >
                <span data-palette={id} data-mantine-color-scheme={mode} />
                <span />
                <span />
                <span />
                <span />
              </span>
              <span className={css.caption}>
                {label}
                {selected && <Check size={iconSize} aria-hidden />}
              </span>
            </button>
          );
        })}
      </div>
      <button
        type="button"
        className={css.more}
        aria-expanded={expanded}
        onClick={() => setExpanded(!expanded)}
      >
        {expanded ? c.less : c.more}
        <ChevronDown size={iconSize} aria-hidden />
      </button>
    </>
  );
}

type Chapter = { title: string; blocks: string[] };
function Wiki({
  chapters,
  label,
  palette,
}: {
  chapters: Chapter[];
  label: string;
  palette: string;
}) {
  const [active, setActive] = useState(0);
  const chapter = chapters[active];
  return (
    <div className={css.wiki}>
      <nav aria-label={label} className={css.index}>
        {chapters.map(({ title }, i) => (
          <button
            type="button"
            key={title}
            aria-current={active === i ? "page" : undefined}
            onClick={() => setActive(i)}
          >
            {title}
          </button>
        ))}
      </nav>
      <select
        className={css.selector}
        aria-label={label}
        value={active}
        onChange={(event) => setActive(Number(event.target.value))}
      >
        {chapters.map(({ title }, i) => (
          <option key={title} value={i}>
            {title}
          </option>
        ))}
      </select>
      <article className={css.article}>
        <h3 aria-live="polite">{chapter.title}</h3>
        {chapter.blocks.map((block) =>
          block.startsWith("    ") ? (
            <pre key={block} className={css.command}>
              <code>
                {block
                  .replace(/^    /gm, "")
                  .replace("--palette nord", "--palette " + palette)}
              </code>
            </pre>
          ) : (
            <p key={block}>{block}</p>
          ),
        )}
      </article>
    </div>
  );
}

export function Tour({ guides }: { guides: Record<"es" | "en", Chapter[]> }) {
  const { t, i18n } = useTranslation();
  const es = i18n.language === "es";
  const language = es ? "es" : "en";
  const c = copy[language];
  const { setColorScheme } = useMantineColorScheme();
  const computed = useComputedColorScheme("light", {
    getInitialValueInEffect: true,
  });
  const mode = useHydrated() ? computed : "light";
  const [sectionIndex, setSectionIndex] = useState(0);
  const { palette } = usePreview();
  const sectionRef = useRef<HTMLElement>(null);
  const title = t("home.title").split(". ");
  const area = areas[sectionIndex - 1];
  const launch = c.sections.length;
  return (
    <div className={css.page}>
      <header className={css.header}>
        <div className={css.brand}>
          <Layers size={uiTokens.iconTiles.compact} aria-hidden />
          {studio}
        </div>
        <LanguageMenu />
        <button
          type="button"
          className={css.launch}
          onClick={() => {
            setSectionIndex(launch);
            sectionRef.current?.focus();
            sectionRef.current?.scrollIntoView?.({ block: "start" });
          }}
        >
          {c.launch}
          <BookOpen size={iconSize} aria-hidden />
        </button>
      </header>
      <main>
        <div className={css.hero}>
          <div>
            <h1>
              {title[0]}. <span>{title[1]}</span>
            </h1>
            <p>{c.intro}</p>
          </div>
          <div className={css.art} aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
        </div>
        <section ref={sectionRef} tabIndex={-1} className={css.section}>
          <nav className={css.sections} aria-label={c.choose}>
            {c.sections.map((label, index) => {
              const Icon = icons[index];
              return (
                <button
                  type="button"
                  key={label}
                  aria-pressed={sectionIndex === index}
                  onClick={() => setSectionIndex(index)}
                  className={css.feature}
                >
                  <Icon size={iconSize} aria-hidden />
                  {label}
                </button>
              );
            })}
          </nav>
          <div className={css.row}>
            <h2>
              {sectionIndex === launch
                ? c.start
                : sectionIndex === 0
                  ? c.palette
                  : area[es ? 1 : 0]}
            </h2>
            <div role="group" aria-label={c.appearance} className={css.mode}>
              <button
                type="button"
                aria-pressed={mode === "light"}
                aria-label={t("common.switchToLight")}
                onClick={() => setColorScheme("light")}
              >
                <Sun size={iconSize} aria-hidden />
                {t("settings.appearance.light")}
              </button>
              <button
                type="button"
                aria-pressed={mode === "dark"}
                aria-label={t("common.switchToDark")}
                onClick={() => setColorScheme("dark")}
              >
                <Moon size={iconSize} aria-hidden />
                {t("settings.appearance.dark")}
              </button>
            </div>
          </div>
          {sectionIndex === 0 && <Gallery labels={c} mode={mode} />}
          {area && (
            <dl className={css.catalog}>
              {area[2].map(([SymbolIcon, Detail, name, en, translation]) => (
                <div key={name}>
                  <dt>
                    <span className={css.illustration} aria-hidden="true">
                      <SymbolIcon strokeWidth={1.7} />
                      <Detail />
                    </span>
                    {name}
                  </dt>
                  <dd>{es ? translation : en}</dd>
                </div>
              ))}
            </dl>
          )}
          {sectionIndex === launch && (
            <Wiki
              chapters={guides[language]}
              label={c.chapter}
              palette={palette}
            />
          )}
        </section>
      </main>
    </div>
  );
}
function usePalette(palettes: string[]) {
  const [saved, save] = useSessionStorage({
    key: storageKey("tour-palette"),
    defaultValue: brand.palette,
  });
  const palette = palettes.includes(saved) ? saved : "default";
  useEffect(() => {
    const root = document.documentElement;
    const original = root.dataset.palette;
    if (palette === "default") delete root.dataset.palette;
    else root.dataset.palette = palette;
    return () => {
      if (original) root.dataset.palette = original;
      else delete root.dataset.palette;
    };
  }, [palette]);
  return { palette, save, palettes };
}

const PreviewContext = createContext<ReturnType<typeof usePalette> | null>(
  null,
);

function usePreview() {
  const preview = use(PreviewContext);
  if (!preview) throw new Error("The tour requires PalettePreview");
  return preview;
}

export function PalettePreview({
  palettes,
  children,
}: {
  palettes: string[];
  children: ReactNode;
}) {
  const value = usePalette(palettes);
  const home = usePathname() === "/";
  return (
    <PreviewContext value={value}>
      {home ? children : <Shell>{children}</Shell>}
    </PreviewContext>
  );
}
