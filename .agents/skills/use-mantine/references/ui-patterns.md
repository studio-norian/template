# Mantine UI: Using Complete Composition Patterns

Sources: [Mantine UI](https://ui.mantine.dev/), its
[official repository](https://github.com/mantinedev/ui.mantine.dev), and
[pinned inventory](ui/manifest.json). These patterns supplement the core library
documentation; they are application compositions, not additional @mantine/core exports.

## Complete scope

The [UI catalog](ui-catalog.md) contains every pattern in the three requested groups:

| Group | Categories | Patterns | Local guide |
| --- | --- | --- | --- |
| Application UI | 14 | 82 | [Application compositions](ui-application.md). |
| Page sections | 7 | 30 | [Page sections](ui-page-sections.md). |
| Blog UI | 3 | 11 | [Blog compositions](ui-blog.md). |

Each of the 123 pattern references includes the main TSX, CSS Modules and helper
TS/TSX/JSON/SVG source files present in its original directory. PNG assets are retained
locally and linked. Shared sibling patterns are cross-linked. There are 256 source
files/assets in total, excluding upstream story/test files. Preview metadata retains
required example props and canvas size information. Each page links the live preview
and pinned source revision, and records source-file hashes.

## Selection and adaptation workflow

1. **Choose by purpose.** Read the group guide, then a category in ui-catalog. Open
   one or two candidate references and, when useful, their live previews. Don't load
   all 123 patterns. Combine compatible patterns rather than copying an entire demo site.
2. **Check versions.** The consulted Mantine UI repository declares Mantine 9.7.3,
   React 19.3.1 and Next 16.4.1, whereas the library documentation snapshot is 9.8.
   Read installed declarations and migration notes; don't silently downgrade the app.
3. **Collect the complete source.** Copy selected implementation, CSS, helper components
   and assets into the project's feature/component structure. Recreate the relative
   helper paths or update imports. Follow Required shared patterns links for sibling
   imports (for example NavbarNested uses NavbarLinksGroup and UserButton).
4. **Resolve dependencies.** Each page lists detected package imports. Use existing
   Lucide icons and i18next resources; adapt any @mantine/form example to RHF + Zod.
   `@mantinex/mantine-logo` is demo branding, not a
   requirement to display Mantine branding in the product. Read actual peer requirements
   for Carousel, Dropzone and dnd-kit before adding packages under project rules.
5. **Adapt Next.js and CSS.** Interactive examples need a client boundary even when
   copied code lacks `'use client'` (the gallery uses Pages Router). Preserve root CSS
   imports and compile required PostCSS mixins. Read [Next.js](nextjs.md) and
   [style integrations](style-integrations.md). Keep SVG/PNG import shape compatible
   with the actual bundler; static image objects may require `.src`, not the object.
6. **Replace demo behavior.** Replace mock records, href="#", preventDefault placeholders,
   no-op submit handlers, fake timers/progress, decorative stats and social actions
   with the requested feature's real state, destinations and native/remote services.
7. **Integrate design and accessibility.** Reuse theme tokens, heading hierarchy,
   labels and chosen density. Preserve keyboard behavior and meaningful action names.
   Verify narrow/short windows, long text, loading/empty/error states, both schemes
   and focus after edits/navigation. Gallery responsive metadata is not a test result.
8. **Verify the feature.** Run project checks and exercise the real interaction. UI
   source availability doesn't implement authentication, contact delivery, persistent
   sorting, uploads, consent policy, analytics or a publishing backend.

## Content and asset handling

External URLs in patterns are enumerated but not mirrored: many demo images come
from Unsplash or other hosts. Replace them with appropriate project content and
verify loading/offline behavior where needed. Bundled source SVG/PNG assets are
included under the repository's [MIT notice](ui/LICENSE.txt); externally hosted content
has its own source/terms. Do not assume a remote image link is an offline bundled asset.

## Source examples are not production guarantees

For example AuthenticationForm contains a no-op submit, prechecked terms, and a
password-length predicate whose wording does not match its boundary. Implement the
actual product rules rather than preserving those demo decisions. Data-table examples
often use small static arrays; larger data needs explicit filtering/pagination strategy.
Gallery layouts contain fixed preview dimensions; adapt them to the screen's actual
AppShell/scroll container rather than preserving every hardcoded demo measurement.

## Refresh and provenance

Run from project root with Node.js 24+ and HTTPS access:

```sh
node .agents/skills/use-mantine/scripts/sync-ui-references.mjs
```

The script resolves a repository revision, reads its tree/category metadata and
downloads selected implementation/assets at that same revision. It generates only
ui-catalog.md and the references/ui resources. It doesn't execute fetched code,
install packages or modify application files. It checks HTTP failures, tree truncation,
unknown categories/file types, missing main components and removed patterns. Category
count changes intentionally require reviewing the parser/scope. It downloads sources
before writing; filesystem failure during generation can require a rerun.

Generated resources are overwritten on refresh; keep authored advice in these guides.
Review changed counts/dependencies/relative imports and update the root/index summaries.
Verify file hashes and catalog coverage, run `npm run check:agents`, then explicitly
load use-mantine. Test chosen patterns in the target app when implementing them; the
authoring checks validate reference integrity, not all 123 live interfaces.
