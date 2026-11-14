// Node.js 24+, no dependencies. Refresh generated Mantine UI references only.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';

const root = new URL('../references/', import.meta.url);
const repo = 'mantinedev/ui.mantine.dev';
async function get(url, binary = false) {
  const response = await fetch(url, { signal: AbortSignal.timeout(60000) });
  if (!response.ok) throw new Error(`${response.status}: ${url}`);
  return binary ? Buffer.from(await response.arrayBuffer()) : response.text();
}
const commit = JSON.parse(await get(`https://api.github.com/repos/${repo}/commits/master`));
if (!/^[a-f0-9]{40}$/.test(commit.sha)) throw new Error('Invalid revision');
const revision = commit.sha;
const raw = `https://raw.githubusercontent.com/${repo}/${revision}/`;
const tree = JSON.parse(await get(`https://api.github.com/repos/${repo}/git/trees/${revision}?recursive=1`));
if (tree.truncated || !Array.isArray(tree.tree)) throw new Error('Incomplete source tree');
const [categoriesSource, packageSource, license] = await Promise.all([
  get(`${raw}data/categories.ts`), get(`${raw}package.json`), get(`${raw}LICENCE`),
]);
if (!license.includes('MIT')) throw new Error('Review upstream license');
const categories = [];
let group;
for (const line of categoriesSource.split('\n')) {
  const heading = line.match(/^\s+name: '(Application UI|Page sections|Blog UI)'/);
  if (heading) group = heading[1];
  const category = line.match(/\{ slug: '([^']+)', name: (['"])(.*?)\2/);
  if (category) categories.push({ group, slug: category[1], title: category[3] });
}
if (categories.length !== 24 || categories.some((c) => !c.group)) throw new Error('Review changed category inventory');
const paths = tree.tree.filter((e) => e.type === 'blob').map((e) => e.path);
const names = paths.filter((p) => /^lib\/[^/]+\/attributes.json$/.test(p)).map((p) => p.split('/')[1]);
if (!names.length) throw new Error('Empty component inventory');
const previous = await readFile(new URL('ui/manifest.json', root), 'utf8').then(JSON.parse).catch((error) => {
  if (error.code !== 'ENOENT') throw error;
  return null;
});
const removed = previous?.entries.filter((e) => !names.includes(e.name)) ?? [];
if (removed.length) throw new Error(`Review removed components: ${removed.map((e) => e.name).join(', ')}`);

const entries = [];
let cursor = 0;
await Promise.all(Array.from({ length: 6 }, async () => {
  while (cursor < names.length) {
    const name = names[cursor++];
    const prefix = `lib/${name}/`;
    const attributes = JSON.parse(await get(`${raw}${prefix}attributes.json`));
    const category = categories.find((c) => c.slug === attributes.category);
    if (!category) throw new Error(`Unknown category for ${name}`);
    const files = [];
    for (const path of paths.filter((p) => p.startsWith(prefix) && !/\.(test|story)\.tsx?$/.test(p) && !p.endsWith('/attributes.json'))) {
      if (!/\.(tsx?|css|json|svg|png)$/.test(path)) throw new Error(`Review new source type: ${path}`);
      const binary = path.endsWith('.png');
      const content = await get(raw + path, binary);
      files.push({ path, relative: path.slice(prefix.length), binary, sha256: createHash('sha256').update(content).digest('hex'), content });
    }
    if (!files.some((f) => f.relative === `${name}.tsx`)) throw new Error(`Missing main component: ${name}`);
    files.sort((a, b) => a.relative === `${name}.tsx` ? -1 : b.relative === `${name}.tsx` ? 1 : a.relative.localeCompare(b.relative));
    const slug = name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
    const packages = [...new Set(files.filter((f) => !f.binary).flatMap((f) => [...f.content.matchAll(/(?:from\s+|import\s*)['"]([^.'"][^'"]*)['"]/g)].map((m) => m[1].startsWith('@') ? m[1].split('/').slice(0, 2).join('/') : m[1].split('/')[0])))].sort();
    const externalAssets = [...new Set(files.filter((f) => !f.binary).flatMap((f) => [...f.content.matchAll(/https?:\/\/[^\s'"`)<]+/g)].map((m) => m[0])))];
    entries.push({ name, slug, group: category.group, category: category.slug, title: attributes.title, attributes, packages, externalAssets, files });
  }
}));
entries.sort((a, b) => a.name.localeCompare(b.name));
const date = new Date().toISOString().slice(0, 10);
const destination = new URL('ui/', root);
await mkdir(destination, { recursive: true });
for (const entry of entries) {
  entry.relatedPatterns = [...new Set(entry.files.filter((f) => !f.binary).flatMap((f) => [...f.content.matchAll(/from\s+['"]\.\.\/([^/]+)\//g)].map((m) => m[1])))];
  if (entry.relatedPatterns.some((name) => !entries.some((e) => e.name === name))) throw new Error(`Unresolved shared pattern in ${entry.name}`);
  let page = `# ${entry.title}\n\nGroup: ${entry.group} · Category: ${entry.category}\n\n[Live preview](https://ui.mantine.dev/component/${entry.slug}/) · [Pinned source](https://github.com/${repo}/tree/${revision}/lib/${entry.name})\n\nRetrieved: ${date}. Revision: \`${revision}\`. MIT license: [LICENSE](LICENSE.txt).\nUpstream example, not a tested application feature. Read [adaptation workflow](../ui-patterns.md)\nbefore copying. Copy required helper files/styles as well as the main component.\n\n## Integration inputs\n\n- Imported packages: ${entry.packages.map((p) => `\`${p}\``).join(', ') || 'None detected'}.\n- Original source directory: \`lib/${entry.name}/\`.\n- Source project dependency versions: [manifest](manifest.json). Match the target project, not blindly these versions.\n\n## Preview metadata\n\n\`\`\`json\n${JSON.stringify(entry.attributes, null, 2)}\n\`\`\`\n\n`;
  if (entry.relatedPatterns.length) page += `## Required shared patterns\n\n${entry.relatedPatterns.map((name) => { const related = entries.find((e) => e.name === name); return `- [${name}](${related.slug}.md) – adapt the relative import when copying.`; }).join('\n')}\n\n`;
  if (entry.externalAssets.length) page += `## External URLs in source\n\nThese URLs remain upstream references, not downloaded assets. Replace demo imagery/links\nwith project-owned content; verify offline availability when required.\n\n${entry.externalAssets.map((url) => `- ${url}`).join('\n')}\n\n`;
  for (const file of entry.files) {
    page += `## ${file.relative}\n\n[Original file](${raw}${file.path}) · SHA-256: \`${file.sha256}\`\n\n`;
    if (file.binary) {
      const local = `assets/${entry.name}/${file.relative}`;
      const target = new URL(local, destination);
      await mkdir(new URL('./', target), { recursive: true });
      await writeFile(target, file.content);
      page += `[Local asset](${local})\n\n`;
    } else {
      const lang = file.path.endsWith('.css') ? 'css' : file.path.endsWith('.svg') ? 'xml' : file.path.endsWith('.json') ? 'json' : 'tsx';
      const fence = '`'.repeat(Math.max(3, ...[...file.content.matchAll(/`+/g)].map((m) => m[0].length + 1)));
      page += `${fence}${lang}\n${file.content}${file.content.endsWith('\n') ? '' : '\n'}${fence}\n\n`;
    }
  }
  await writeFile(new URL(`${entry.slug}.md`, destination), page);
}
await writeFile(new URL('LICENSE.txt', destination), license);
await writeFile(new URL('manifest.json', destination), `${JSON.stringify({ retrieved: date, repository: repo, revision, categories, sourceDependencies: JSON.parse(packageSource).dependencies, entries: entries.map((e) => ({ ...e, files: e.files.map(({ content, ...f }) => f) })) }, null, 2)}\n`);
let catalog = '# Mantine UI Pattern Catalog\n\nGenerated from the official Mantine UI repository. Read [adaptation workflow](ui-patterns.md)\nfirst, then only the selected pattern. Each reference contains main TSX, CSS, helper\nsource files and local assets where present. [Provenance and versions](ui/manifest.json).\n\n';
for (const group of [...new Set(categories.map((c) => c.group))]) {
  const total = entries.filter((e) => e.group === group).length;
  catalog += `## ${group}\n\n${total} patterns.\n\n`;
  for (const category of categories.filter((c) => c.group === group)) {
    catalog += `### ${category.title}\n\n[Official category](https://ui.mantine.dev/category/${category.slug}/)\n\n| Pattern | Source component |\n| --- | --- |\n`;
    for (const entry of entries.filter((e) => e.category === category.slug)) catalog += `| [${entry.title}](ui/${entry.slug}.md) | ${entry.name} |\n`;
    catalog += '\n';
  }
}
await writeFile(new URL('ui-catalog.md', root), catalog);
console.log(JSON.stringify({ revision, patterns: entries.length, categories: categories.length, groups: Object.fromEntries([...new Set(categories.map((c) => c.group))].map((g) => [g, entries.filter((e) => e.group === g).length])), sourceFiles: entries.reduce((sum, e) => sum + e.files.length, 0) }, null, 2));
