# Expert Decision Playbook

Use this as the entry point for implementation tasks. Read only the relevant bundle,
then inspect the exact source page for each unfamiliar API. For source disagreements
use [verified contracts](api-contracts.md).

## Task bundles

| Request | Read first | Establish before editing |
| --- | --- | --- |
| First Mantine setup | overview, nextjs, theming, styling | Installed versions, approved dependencies, root/provider ownership and CSS order. |
| New application screen | interface-workflow, ui-application, accessibility | Primary task, content hierarchy, navigation, state owner and small-window layout. |
| Form or editor | state-and-data, recipes (RHF section), use-react-hook-form; use-zod for schemas | Draft/input/output types, record lifetime, reset baseline and real save contract. |
| Search/select | components-inputs, api-contracts, hooks | Option identity, free text versus fixed choice, search state and stale-request policy. |
| Data table/dashboard | ui-application, components-content, state-and-data | Rows/keys, filtering/sort/pagination ownership, selection scope and metric units. |
| Modal/drawer workflow | components-overlays, accessibility, recipes | Trigger, focus, scroll, nested portals, save/close/cancel behavior. |
| Theme/style change | theming, color-schemes, styling, responsive | Global token versus local override, all affected states/schemes, CSS specificity. |
| Marketing/help/blog page | ui-page-sections or ui-blog, ui-patterns | Semantic headings, real content/destinations, image assets and interactive actions. |
| Dates/schedule | dates, schedule, state-and-data | Date-only versus instant, timezone, recurrence/resource rules and durable edits. |
| Chart | charts, accessibility | The question answered, data/units/aggregation, bounded dimensions and textual equivalent. |
| Extension | corresponding guide, extensions, nextjs | Package/peer/style setup, provider scope, assets and native/browser boundary. |
| Bug or migration | verification, migration, api-contracts | Minimal reproduction, installed contract, state transitions and regression boundary. |

Names above refer to Markdown guides linked from [index](index.md). When using a
gallery pattern also open its exact ui-catalog reference, including helper files.

The form/form-validation guides describe the separate Mantine Form library. Read
them for upstream-example analysis or explicit migration, not as the default project
form workflow. Upstream examples with literal copy or Tabler icons need i18next/Lucide
adaptation before becoming application code.

## Reuse hierarchy

1. Reuse an existing project component that already expresses the intended behavior.
2. Use a Mantine component with props/theme/CSS for common interactions.
3. Adapt a gallery composition for page structure or repeated visual patterns.
4. Compose low-level primitives only when ready-made behavior genuinely falls short.
5. Build a Mantine factory/polymorphic component only when theme/defaults/slot APIs
   are part of the reusable component's real public contract.

Don't introduce a generic component framework for one screen. Don't retain duplicated
provider trees or competing form owners just because two examples use different ones.

## Small implementation contract

For a nontrivial screen, establish these facts in working notes or a concise update;
do not add unnecessary permanent project documentation for every task:

- **Purpose:** user goal and primary/secondary actions.
- **Structure:** route/client boundary, shell regions, scroll owner and semantic headings.
- **Data:** accepted model, editable draft, IDs, null/empty values and external boundary.
- **States:** loading, populated, empty/no-results, invalid, saving, failure and success.
- **Interactions:** keyboard, focus, overlays, selection, dismissal and record changes.
- **Design:** existing tokens, density, spacing rhythm, scheme and narrow-window behavior.
- **Evidence:** exact component source/version, checks required and runtime limitations.

If the user supplied a reference image/design, extract its hierarchy/spacing/type/color
decisions instead of choosing unrelated gallery aesthetics. If content is missing,
use reasonable task-specific copy and clearly identify placeholders that still need
real domain data; don't silently invent working integrations.

## Design decisions that materially affect quality

- One clear primary action per task region, with distinct secondary/destructive intent.
- Shared typography/spacing/surface tokens; visual size does not determine heading rank.
- Consistent density with usable controls and focus indicators; desktop doesn't mean
  mouse-only or fixed-size content.
- Match feedback location to the problem: field error at the field, operation failure
  near the action, global notification only when it adds useful context.
- Preserve useful data while refreshing; show first-use empty separately from a
  search with zero matches. Don't use decorative loaders after data is already available.
- Keep long labels, missing images, locale formatting and short windows in the layout
  design rather than treating them as finishing touches.

## Completion standard

A screen is complete when its requested interaction works through its actual data
boundary, its failure/retry path is understandable, and its relevant responsive,
keyboard and theme states have been checked. An attractive screenshot, compiled JSX,
or copied upstream example alone is not enough. Report completed checks separately
from source review and remaining checks; don't describe the agent or skill as infallible.
