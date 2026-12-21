// Read-only integrity/coverage audit. Node.js 24+, no network/dependencies.
import { loadReferences } from '../../../scripts/references.mjs';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const digest = (value) => createHash('sha256').update(value).digest('hex');

export function checkLibrarySnapshot(text, entry) {
  const body = text.replace(/^<!--[^\n]+-->\n<!--[^\n]+-->\n\n/, '');
  const errors = [];
  if (!text.includes(`SHA-256 of original: ${entry.sha256}`)) errors.push('original hash metadata mismatch');
  if (digest(body) !== entry.storedSha256) errors.push('stored body hash mismatch');
  return errors;
}

export function extractUIPattern(page, entry) {
  const blocks = [...page.matchAll(/^(`{3,})(?:tsx|css|xml|json)\n([\s\S]*?)^\1\n/gm)].slice(1);
  const errors = [];
  const sources = [];
  let index = 0;
  for (const file of entry.files.filter((file) => !file.binary)) {
    let body = blocks[index++]?.[2];
    if (body === undefined) { errors.push(`missing code block: ${file.path}`); continue; }
    // Generator adds one closing newline when the original has none.
    if (digest(body) !== file.sha256 && digest(body.replace(/\n$/, '')) === file.sha256) body = body.replace(/\n$/, '');
    if (digest(body) !== file.sha256) errors.push(`source hash mismatch: ${file.path}`);
    sources.push({ path: file.path, body });
  }
  if (index !== blocks.length) errors.push('unexpected source code block count');
  return { errors, sources };
}

export async function auditReferences(root = new URL('../references/', import.meta.url)) {
  const prefix = '.agents/skills/use-mantine/references/';
  const packed = root.href === new URL('../references/', import.meta.url).href ? loadReferences() : new Map();
  const read = async (relative) => packed.get(prefix + relative) ?? readFile(new URL(relative, root), 'utf8');
  const [library, ui, catalog, uiCatalog, guideIndex] = await Promise.all([
    read('upstream/manifest.json').then(JSON.parse), read('ui/manifest.json').then(JSON.parse),
    read('catalog.md'), read('ui-catalog.md'), read('index.md'),
  ]);
  const errors = [];
  const check = (condition, message) => { if (!condition) errors.push(message); };
  const libraryIds = library.entries.map((e) => e.id);
  const uiSlugs = ui.entries.map((e) => e.slug);
  check(new Set(libraryIds).size === libraryIds.length, 'duplicate library ID');
  check(new Set(uiSlugs).size === uiSlugs.length, 'duplicate UI slug');
  check(new Set(ui.categories.map((c) => c.slug)).size === ui.categories.length, 'duplicate UI category');
  for (const [directory, ids] of [['upstream/', libraryIds], ['ui/', uiSlugs]]) {
    const actual = (await readdir(new URL(directory, root))).filter((f) => f.endsWith('.md')).map((f) => f.slice(0, -3));
    for (const file of packed.keys()) if (file.startsWith(prefix + directory)) actual.push(file.slice((prefix + directory).length, -3));
    for (const id of ids) check(actual.includes(id), `missing snapshot: ${directory}${id}`);
    for (const id of actual) check(ids.includes(id), `unmapped snapshot: ${directory}${id}`);
  }
  for (const entry of library.entries) {
    const text = await read(`upstream/${entry.id}.md`);
    errors.push(...checkLibrarySnapshot(text, entry).map((e) => `${entry.id}: ${e}`));
    check(catalog.includes(`(upstream/${entry.id}.md)`), `library catalog missing ${entry.id}`);
    check(catalog.includes(`(${entry.url})`), `library source URL missing ${entry.id}`);
  }
  const allSourcePaths = new Set(ui.entries.flatMap((e) => e.files.map((f) => f.path)));
  let sourceFiles = 0;
  for (const entry of ui.entries) {
    const page = await read(`ui/${entry.slug}.md`);
    check(uiCatalog.includes(`(ui/${entry.slug}.md)`), `UI catalog missing ${entry.slug}`);
    check(ui.categories.some((c) => c.slug === entry.category && c.group === entry.group), `unknown category/group: ${entry.name}`);
    check(entry.files.some((f) => f.path === `lib/${entry.name}/${entry.name}.tsx`), `missing main source: ${entry.name}`);
    const extracted = extractUIPattern(page, entry);
    errors.push(...extracted.errors.map((e) => `${entry.name}: ${e}`));
    for (const file of entry.files) check(page.includes(`## ${file.relative}\n`), `source filename heading missing: ${file.path}`);
    for (const source of extracted.sources) {
      for (const match of source.body.matchAll(/(?:from\s+|import\s*)['"](\.[^'"]+)['"]/g)) {
        const stem = path.posix.normalize(path.posix.join(path.posix.dirname(source.path), match[1]));
        check([stem, `${stem}.ts`, `${stem}.tsx`, `${stem}/index.ts`, `${stem}/index.tsx`].some((p) => allSourcePaths.has(p)), `unresolved import: ${source.path} -> ${match[1]}`);
      }
    }
    for (const file of entry.files.filter((f) => f.binary)) {
      const asset = await readFile(new URL(`ui/assets/${entry.name}/${file.relative}`, root));
      check(digest(asset) === file.sha256, `binary hash mismatch: ${file.path}`);
    }
    for (const name of entry.relatedPatterns ?? []) {
      const target = ui.entries.find((e) => e.name === name);
      check(target && page.includes(`(${target.slug}.md)`), `missing shared-pattern link: ${entry.name} -> ${name}`);
    }
    sourceFiles += entry.files.length;
  }
  for (const license of ['upstream/LICENSE.txt', 'ui/LICENSE.txt']) check((await read(license)).includes('MIT'), `missing MIT notice: ${license}`);
  const guides = (await readdir(root)).filter((f) => f.endsWith('.md'));
  for (const file of packed.keys()) if (file.startsWith(prefix) && !file.slice(prefix.length).includes('/')) guides.push(file.slice(prefix.length));
  for (const guide of guides.filter((f) => f !== 'index.md')) check(guideIndex.includes(`(${guide})`), `unindexed guide: ${guide}`);
  const taskGuides = guides.length - 4;
  const totalMarkdownReferences = guides.length + library.entries.length + ui.entries.length;
  check(guideIndex.includes(`There are ${taskGuides} authored task guides and ${totalMarkdownReferences} Markdown references total.`), 'stale index reference counts');
  const sources = await read('sources.md');
  check(sources.includes(`**${taskGuides} task guides**`) && sources.includes(`There are ${totalMarkdownReferences} Markdown reference files`), 'stale source-guide counts');
  return {
    libraryPages: library.entries.length, uiPatterns: ui.entries.length,
    uiCategories: ui.categories.length, verifiedUISourceFiles: sourceFiles,
    taskGuides,
    totalMarkdownReferences,
    errors,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const result = await auditReferences();
    console.log(JSON.stringify(result, null, 2));
    if (result.errors.length) process.exitCode = 1;
  } catch (error) {
    console.error(`Mantine references: ${error.message}`);
    process.exitCode = 1;
  }
}
