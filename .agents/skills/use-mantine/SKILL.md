---
name: use-mantine
description: Build, organize, style, explain, debug, and migrate Mantine interfaces and project React component packages. Use for component file structure, public APIs, colocated documentation, Next.js setup, themes, styling, accessibility, core components/hooks, forms, extensions and Mantine UI patterns.
---

# Use Mantine

## Responsibility

Own component APIs and theme implementation. Leave visual priorities to how-design.

**Acceptance.** Exercise the component with keyboard, both themes and its narrowest supported width.

## Purpose and Scope

Create coherent, accessible interfaces using Mantine's actual component contracts,
theme tokens, interaction primitives and form lifecycles. This skill combines
task-oriented guides with individually indexed official documentation snapshots:
all core component and hook pages, forms, styling and requested extensions.
Framework implementation guidance is limited to Next.js.
The complete Mantine UI gallery is also available: 123 composition patterns across
Application UI, Page Sections and Blog UI, with source code, CSS and helper assets.

## Inputs and Prerequisites

- Inspect project rules, manifest/lockfile, existing layout/provider/theme, styles,
  state/form ownership, runtime boundaries and verification commands.
- Establish the screen's purpose, primary action, data shape, loading/empty/error
  states, navigation, localization and target window sizes.
- Check installed versions before selecting APIs. Sources consulted November 13,
  2026 describe Mantine 9.8.0 (React 19.2+), including APIs absent in v7/v8.
- Resolve installed packages and configured providers from root context and code.
  This project uses RHF for forms and Lucide for icons; Mantine Form examples are
  reference material, not the implementation default. It uses static export in Tauri;
  there is no runtime Next.js server, API route or Server Action backend.

## Reference Routing

For implementation, start with [decision playbook](references/decision-playbook.md)
and [reference index](references/index.md), then load only the relevant task bundle.
For exact props, hook signatures, selectors, examples and accessibility contracts,
open the individual local page in the [official catalog](references/catalog.md).
For ready-made layouts and page/content sections use [Mantine UI adaptation](references/ui-patterns.md)
and the [123-pattern catalog](references/ui-catalog.md). Read only selected patterns;
do not preload either collection. [Sources](references/sources.md) explains
version-sensitive behavior, generated metadata limitations, provenance and refresh.
Paths are skill-relative; application commands/paths are project-root-relative.
For multi-library features read [application state](../../state/app.md).
For visual hierarchy, spacing, typography, color, depth or state design, load
[how-design](../how-design/SKILL.md). It owns design intent and review criteria;
this skill and the installed Mantine theme own implementation. Apply its principles
through Mantine components and theme tokens. For a narrow API, prop or styling fix,
use the installed contracts and project theme directly; follow the project's
[design-system rule](../../rules/design-system.md) for constraints and style-file
conventions, and do not introduce a parallel token system.
For creating or reorganizing a project React component, read
[component structure](references/component-structure.md) before choosing files,
public exports, documentation, hooks, helpers, stories or tests.

## Evidence and Quality Bar

- Resolve version-sensitive contracts with installed exports/types first, matching
  documentation second, and source inspection when they conflict. Use
  [verified contracts](references/api-contracts.md); never invent props or trust a
  generated `Import:` header over real exports.
- Keep data ownership explicit with [state/data](references/state-and-data.md). Use
  [recipes](references/recipes.md) for concrete validation, save/reset and adapter flows.
- For new interactive surfaces, apply [accessibility](references/accessibility.md)
  throughout composition, not as a final cosmetic pass.
- A gallery example is a starting implementation, not proof of working authentication,
  uploads, persistence or navigation. Replace placeholders and exercise the real flow.
- Respect the project's dependency decisions and existing design system. This skill
  is not independent authorization to install libraries or replace established tooling.

## Workflow

For a product accent set theme.primaryColor in config/brand.json. Supply ten shades per custom family. Inject typed palettes and component classNames in styles/brand.ts following the [product theme contract](../../../docs/design-style.md#product-theme). Optional theme.primaryShade accepts an integer from 0 to 9 or a complete light/dark pair. Check the local styles/brand.ts adapter in older projects. Run `npm run brand:check` and `npm run typecheck` before checking rendered contrast.

Prefer an existing pattern, then theme variant, then a Mantine primitive with imported CSS Modules. Adapt examples to [Norian](../../../docs/norian-design.md). Never copy presentation props.

1. **Inspect and define.** Trace the existing UI, dependencies and data owner. Define
   observable acceptance criteria, semantic hierarchy and interaction states.
2. **Select.** Choose layout primitives, inputs, navigation, overlays and feedback
   from the catalog. Prefer a supported component over recreating its keyboard/focus
   behavior. Read its full page before using unfamiliar props or compound parts.
   For composed screens, also select an appropriate Mantine UI pattern; include its
   CSS/helpers/assets and replace demo state, links and no-op actions with real behavior.
3. **Establish foundations.** For setup, read overview, Next.js, theming and styling.
   Align Mantine package versions, extension peers and CSS order. Keep application
   theme/provider ownership explicit and first-render markup deterministic.
4. **Compose.** Implement semantic layout, theme tokens, responsive CSS, meaningful
   labels and complete loading/empty/error/success states. Keep native operations
   behind the actual Tauri bridge; isolate React interactivity in client boundaries.
5. **Wire state.** Choose controlled/uncontrolled ownership, exact value types,
   validation and submission lifecycle. Keep one form owner; use Mantine inputs with
   RHF in this project. Route form lifecycle to use-react-hook-form and parsing to
   use-zod; use-mantine owns presentation and component adapters.
6. **Refine.** Verify focus entry/return, keyboard navigation, overlay stacking,
   scroll ownership, small windows, light/dark themes and long/localized content.
   For Modal with a built-in close control, pass a translated aria-label via
   `closeButtonProps`. Verify its accessible name independently of the title. Keep the theme’s ModalHeader and DrawerHeader presentation roles so overlay headers do not become page banners. Preserve the dialog title and heading semantics.
   Use Styles API selectors and CSS variables for presentation.
7. **Verify and deliver.** Follow project checks and [verification](references/verification.md).
   Report files, behavior, dependency/version decisions, checks actually run and any
   remaining native/browser limitations. A screenshot alone does not verify behavior.
   For skill/reference maintenance, also run the read-only
   `node .agents/skills/use-mantine/scripts/check-references.mjs` from project root.

### Preserve component insets

Map [spacing roles](../../../docs/ui-patterns.md#spacing-contract) to the
surface that draws the background or border. Inspect the rendered root and
label slots, including UnstyledButton, compact density and wrapped text.
Use theme defaults or CSS Module classes through className or classNames.
Keep the same inset when an interactive row changes color. Check the final
computed rule after Mantine loads. Avoid duplicate padding on nested wrappers
and keep icon-only controls square with an accessible name.

## Expected Output

Deliver the requested screen, reusable component, fix, migration or source-grounded
explanation. Reuse project conventions; introduce only dependencies needed by the task.
For a screen, include the primary interaction and its state transitions, not just
decorative markup. For an explanation, identify the exact version and source contract.

## Failure and Recovery

- Broken layout/styles: check provider, core/extension stylesheet imports and cascade.
- Hydration/client-boundary errors: check browser-derived initial state, function props
  crossing server boundaries and compound component access; read Next.js guidance.
- Unresponsive input: check event-vs-value callback, null/empty types and ownership.
- Form fails to reset: for project RHF forms inspect reset/defaultValues/Controller
  wiring; only Mantine Form examples use `form.key(path)` and `getInputProps`.
- Overlay closes unexpectedly: check nested portals, click-outside and event handling.
- Missing export: compare installed version with migration guide; generated source
  page `Import:` headers are not guaranteed real exports.
- Source unavailable: use the attributed local snapshot and disclose its date;
  validate uncertain APIs against installed declarations rather than inventing them.

## Examples

- “Build a settings screen”: use interface workflow, layout/inputs, state/data and
  RHF/Zod guides; read Next.js setup if its boundary changes. Verify save failure/retry,
  keyboard flow and responsive layout.
- “Add a resource scheduler”: read schedule setup, events/recurrence and resource view
  pages; implement accepted edits through the domain owner and verify conflicts.
- “Fix a Rust parsing function”: does not need this skill unless Mantine UI is involved.
