# Sources, Attribution, Coverage and Maintenance

Consulted November 13, 2026. Entry: [Getting Started](https://mantine.dev/getting-started/).
The live site identified itself as **Mantine v9.8.0**. Primary sources are the official
[LLM inventory](https://mantine.dev/llms.txt), standalone Markdown pages and
[sitemap](https://mantine.dev/sitemap.xml). Authors: Mantine contributors; upstream
copyright/licensing is preserved in [LICENSE.txt](upstream/LICENSE.txt).

## Resource structure and scope

- **35 task guides** are original operational synthesis, not a claim that every
  source example was compiled or executed.
- **351 individual upstream pages** preserve the official Markdown content, with
  root-relative website links made absolute and retrieval/source/hash/attribution
  comments added. They include demos, definitions,
  props, Styles API tables and accessibility sections where upstream supplies them.
- [Catalog](catalog.md) maps every downloaded page to its local path and official URL.
- [Manifest](upstream/manifest.json) records section, title, URL, canonical candidate,
  retrieval date, original/normalized-body SHA-256 and sitemap match for each source.
- [Mantine UI catalog](ui-catalog.md) adds **123 complete composition references**,
  covering all Application UI, Page Sections and Blog UI categories. Source code,
  CSS, helper files and local assets come from a pinned official repository revision.
  See [adaptation/provenance](ui-patterns.md) and [UI manifest](ui/manifest.json).
- [Index](index.md) routes agents to the relevant guide and source instead of loading
  the entire collection. There are 513 Markdown reference files: 35 task guides,
  index, two catalogs, this source guide, 351 library pages and 123 UI patterns.

| Requested area | Snapshot coverage |
| --- | --- |
| Overview | Getting Started, Browser Support, Contributing, About, Support (5). |
| Framework | Next.js only; App Router and Pages Router guidance within that page. |
| Integrations | Storybook, TS, JS, Jest, Vitest, icons, LLM guide and oxc. |
| Theming | All 6 theme/provider/color/typography/default-prop pages. |
| Styling | All 23 styles pages, including integrations, headless, RTL and performance. |
| Styling “Other” | Controlled/uncontrolled, custom components, functions and polymorphism. |
| Hooks | 83 hook topic pages plus setup; multiple related exports retained on their parent pages. |
| Form | All 16 pages, including all-input examples, recipes, context, actions and useField. |
| Core components | 123 component pages plus setup; compound components remain within parent pages. |
| Dates | 20 component pages plus setup. |
| Charts | 22 chart pages plus setup. |
| Schedule | 11 component/view pages, setup, events data and recurrence (14). |
| Code highlight | Setup, CodeHighlight (including Tabs), Diff and JsonViewer (4). |
| Emoji | Setup, picker, input and popover (4). |
| Other extensions | All 10 X pages, including extension overview and legacy code-highlight route. |
| Migration supplement | 6→7, 7→8, 8→9 and Tiptap 2→3 guides. |

The selected general Guides group has 16 pages; oxc is counted separately. Counts
refer to documentation pages, not all exported symbols. FAQ and changelog archives,
404, and Vite/React Router/TanStack Start framework guides are outside the requested
scope. Style/test integration source pages can mention other bundlers; their examples
are retained as source, but local implementation guidance explicitly targets Next.js.
External linked manuals are not recursively mirrored.

Mantine UI is an additional explicitly included source, not part of the library's
llms.txt inventory: 82 Application UI + 30 Page Sections + 11 Blog UI = 123 patterns.
Its 24 categories match the live gallery and repository category metadata. The
consulted repository revision is `963b955c5cef4bcc6008d40a0431e46ef771c254`, whose
manifest declares Mantine 9.7.3. Its separate [MIT license](ui/LICENSE.txt), source-file
hashes and dependency versions are retained. Original local implementation/assets
are included; remote demo images remain URLs and story/test infrastructure is excluded.

## Inventory cross-check and source caveats

The source snapshot matches the selected llms.txt inventory. The sitemap agrees with
350 canonical candidates; its roving-index entry is malformed as
`https://mantine.dev/hooks/use-roving-/index`. The valid standalone source
[useRovingIndex](upstream/hooks-use-roving-index.md) is retained from llms.txt.
Do not delete a documented hook just because that sitemap route is malformed.

The machine-readable site is a strong lookup source, but not a flawless API spec:

- Generated `Import:` headers on prose pages can invent names such as formValues,
  formSchemaValidation, getInputProps or ScheduleEventsData. The actual methods/types
  are in the body and installed declarations. The Tiptap page header says TipTap,
  while its body uses the real RichTextEditor API.
- Some hook prose still describes v8 behavior although code/definitions/migration
  describe v9. Specifically fullscreen, mouse and mutation observer need the split
  APIs recorded below. Do not copy the old generic useFullscreen import.
- useId's prose says a random ID stays unchanged until unmount. Inspected source
  seeds from React useId, then generates another ID after mount. It is suitable for
  paired accessibility attributes; don't use it as durable business identity.
- Next.js compound examples use shorthand string children to explain boundaries;
  Popover.Target still requires a ref-capable actual target element in real UI.
- Form source getInputProps includes an illustrative boolean-return validation rule;
  use error-node/null rules as specified by the validation guide.
- Schedule setup repeats CSS blocks; use the complete core→dates→schedule order.
- Source snippets can import `./data`, demo CSS or helper functions not included in
  the snippet. Some generated tables/interactive demos are absent. Read human docs
  or installed types when needed; “full snapshot” means the provided Markdown body,
  not every visual demo asset or a separately audited implementation.
- Framework/test/StyleX setup examples need current Next-compatible tooling; don't
  replace this project's bundler based on a Vite integration example.
- Select/MultiSelect prose and older examples can imply string-only values. The
  inspected source is generic over primitive values. Local guides were corrected
  to distinguish an optional string-ID convention from a library restriction.
- schemaResolver validates and returns errors but does not return successful schema
  transforms as submit values. form.watch/useWatchValue are hook-based APIs, and
  submission rejection needs explicit application error handling. See
  [verified contracts](api-contracts.md) for exact source-grounded behavior.

## Pinned implementation checks

Inspected upstream revision: `17172b23e8f1b7d201e4e77a3e1e58ba361858f9`.
This is a repository revision, not proof of an installed or registry-published release.

| Official code | Clarification |
| --- | --- |
| [hooks index](https://github.com/mantinedev/mantine/blob/17172b23e8f1b7d201e4e77a3e1e58ba361858f9/packages/@mantine/hooks/src/index.ts) | Actual split exports, session-storage helpers and useRovingIndex. |
| [use-id](https://github.com/mantinedev/mantine/blob/17172b23e8f1b7d201e4e77a3e1e58ba361858f9/packages/@mantine/hooks/src/use-id/use-id.ts) | React-derived first ID and post-mount generated ID; static ID override. |
| [fullscreen](https://github.com/mantinedev/mantine/blob/17172b23e8f1b7d201e4e77a3e1e58ba361858f9/packages/@mantine/hooks/src/use-fullscreen/use-fullscreen.ts) | useFullscreenDocument and useFullscreenElement. |
| [mouse](https://github.com/mantinedev/mantine/blob/17172b23e8f1b7d201e4e77a3e1e58ba361858f9/packages/@mantine/hooks/src/use-mouse/use-mouse.ts) | Ref-bound useMouse and document useMousePosition, with callback-ref cleanup. |
| [mutation observer](https://github.com/mantinedev/mantine/blob/17172b23e8f1b7d201e4e77a3e1e58ba361858f9/packages/@mantine/hooks/src/use-mutation-observer/use-mutation-observer.ts) | Ref API versus explicit target/resolver API. |
| [Select](https://github.com/mantinedev/mantine/blob/17172b23e8f1b7d201e4e77a3e1e58ba361858f9/packages/@mantine/core/src/components/Select/Select.tsx) and [MultiSelect](https://github.com/mantinedev/mantine/blob/17172b23e8f1b7d201e4e77a3e1e58ba361858f9/packages/@mantine/core/src/components/MultiSelect/MultiSelect.tsx) | Generic primitive values and callback types, stringified option lookup. |
| [Primitive](https://github.com/mantinedev/mantine/blob/17172b23e8f1b7d201e4e77a3e1e58ba361858f9/packages/@mantine/core/src/core/utils/primitive/primitive.ts) | string/number/boolean/bigint union in this revision. |
| [schemaResolver](https://github.com/mantinedev/mantine/blob/17172b23e8f1b7d201e4e77a3e1e58ba361858f9/packages/@mantine/form/src/schema-resolver.ts) | Issue mapping and sync/async return behavior; successful parsed output is discarded. |
| [useForm](https://github.com/mantinedev/mantine/blob/17172b23e8f1b7d201e4e77a3e1e58ba361858f9/packages/@mantine/form/src/use-form.ts) | transformValues submission path, submitting and rejection handling; independent isValid path. |
| [form watch](https://github.com/mantinedev/mantine/blob/17172b23e8f1b7d201e4e77a3e1e58ba361858f9/packages/@mantine/form/src/hooks/use-form-watch/use-form-watch.ts) | Hook ordering, useWatchValue subscription and watch effect lifecycle. |
| [input state](https://github.com/mantinedev/mantine/blob/17172b23e8f1b7d201e4e77a3e1e58ba361858f9/packages/@mantine/hooks/src/use-input-state/use-input-state.ts) | Checkbox checked versus text value and direct-value handlers. |

## Refresh procedure

This procedure refreshes the library documentation collection. For the separate
Mantine UI collection use the command and review procedure in [UI adaptation](ui-patterns.md).

The skill-relative [sync script](../scripts/sync-references.mjs) requires Node.js 24+
and HTTPS access; it uses only Node built-ins. From the project root run:

```sh
node .agents/skills/use-mantine/scripts/sync-references.mjs
```

It fetches inventory/sitemap, selects the documented scope, downloads source pages
with bounded concurrency/timeouts, validates Markdown responses and the MIT license,
then refreshes only upstream snapshots/manifest/license and the generated catalog.
It never edits application files or the authored guides, installs packages, runs
Git or executes source examples. Paths resolve from the script location, not cwd.
Non-2xx responses, malformed/duplicate inventory or removed pages stop refresh with
a nonzero exit; removed pages require manual review instead of silent deletion.

Review local edits to generated files before refreshing: refresh overwrites those
generated resources. All network downloads are validated before writing, but an I/O
failure during writing can leave a partial refresh; rerun after resolving it and
check hashes. Update authored guide counts, version notes and discrepancies when the
inventory changes; the script does not infer new API compatibility automatically.

After refresh compare manifest IDs with live inventory, review sitemap exceptions,
run the read-only integrity audit and shared checks:

```sh
node .agents/skills/use-mantine/scripts/check-references.mjs
npm run check:agents
```

The [integrity audit](../scripts/check-references.mjs) requires Node.js 24+ only, makes
no network requests and never writes files. It checks library normalized-body hashes,
original-hash metadata, UI code/binary hashes, complete file/catalog mapping, category
membership, local source imports, shared-pattern links, license presence and guide
indexing. It exits 1 on mismatch/missing/unreadable resources and 0 on success.
It compares against recorded manifests; it does not establish live inventory freshness,
compile samples or prove accessibility. Shared checks cover Markdown link targets.

Then
load use-mantine explicitly. Walk through a representative form screen and an
extension workflow using only their selected guides. A non-UI Rust task should not
trigger the skill. Documentation/link checks do not establish runtime library behavior.
