# UI Patterns

Read when designing, implementing or reviewing UI and UX in this template.
These are the project's durable UI conventions; the workflow lives in the
`design-ui-ux` skill and design intent comes from `how-design`.

## Authority and sources

| Concern                                              | Authoritative source                                                      |
| ---------------------------------------------------- | ------------------------------------------------------------------------- |
| UI/UX delivery procedure                             | [design-ui-ux skill](../.agents/skills/design-ui-ux/SKILL.md)             |
| Design intent, hierarchy, states and review severity | [how-design skill](../.agents/skills/how-design/SKILL.md)                 |
| Implemented tokens, components and runtime behavior  | Mantine 9 and the project theme in `styles/theme.ts`                      |
| Visual style direction, presets and profile values   | [Design style profiles](design-style.md) / `styles/style-profiles.ts`     |
| Contrast overrides and global CSS                    | `app/globals.css`, including light/dark `dimmed` and `placeholder` values |
| Shell and navigation                                 | `components/layout/workspace-shell.tsx`                                   |
| Shared state components                              | `components/shared/`                                                      |
| App providers and notifications root                 | `providers/app-providers.tsx`                                             |
| Copy and localization                                | `lib/i18n/locales/{en,es}/common.json`                                    |
| Hard UI constraints                                  | [design-system rule](../.agents/rules/design-system.md)                   |

Use [Norian](norian-design.md) and imported CSS Modules. The theme owns component contracts.

## Layout and responsiveness

### Spacing token decision table

### Spacing contract

Use these CSS pixel baselines at default zoom in proposals and products. Scale
with the root font. Apply page gutters once to the content column inside the
shell. A centered max-width can supply the gutter. Measure text against the
visible surface, including its borders, after wrapping and in both directions.

| Boundary                         | Token                      | Minimum | Preferred |
| -------------------------------- | -------------------------- | ------- | --------- |
| Page below 48em                  | --space-page               | 16      | 20–24     |
| Page from 48em                   | --space-page               | 24      | 32        |
| Page from 62em                   | --space-page               | 32      | 48–64     |
| Card or surfaced form, all sides | --space-card, --space-form | 16      | 20–24     |
| Text button, inline              | --space-button             | 12      | 16–20     |
| Alert, all sides                 | --space-alert              | 12      | 16        |
| Interactive row, inline          | --space-row                | 12      | 16        |
| Between independent sections     | --space-section            | 24      | 32–48     |

Keep smaller gaps within a group. Preserve the touch target independently.
Full-bleed media and rules can touch the boundary. Flush editorial links or
lists may align to a padded parent while transparent and unboxed. If hover,
selection, error or focus paints a surface, retain the inset in every state
to prevent a layout shift. An external focus ring alone needs clearance from
clipping, not extra internal padding. Record the alignment reason and evidence
for exceptions. Never exempt a whole subtree or remove feedback to pass.

Run `npm run ui:audit` on entry screens. The report flags measured gaps
below the minimum (0.5px rounding tolerance) for review. Gaps below half the
minimum block the audit. Inspect the reported side in the stated interaction.
Automatic detection covers page text and common painted controls and panels.
Use `data-spacing="card"`, `form`, `button`, `alert` or `row` on custom surfaces.
Mark consecutive independent sections with `data-spacing="section"` to measure
vertical separation. No attribute is required on ordinary transparent lists.
Check icons, input text, clipping, sticky overlays and dynamic states manually.

Use space-control within controls, space-card inside panels and space-group between related groups. Use the spacing scale for precise internal alignment. Use logical properties and intrinsic dimensions.

### Structural rules

Preserve reading order. Bound long prose, keep controls close to their results and recompose multi-pane views at narrow widths.

### Standard page blueprint

Use PageContainer, PageHeader, optional Toolbar, PageSection and meaningful loading, empty, result and recovery states. Include one primary action per decision context.

### Placement decision table

| Element                                    | Required location and pattern                                                                                              |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| Page title, description and primary action | `PageHeader`; one solid primary `Button` with a Lucide `leftSection` icon in `actions`                                     |
| Secondary page actions                     | `PageHeader` `actions`, `variant="light"` or `"default"`                                                                   |
| Global utilities (theme, language)         | `WorkspaceShell` header right, icon-only `ActionIcon` with translated `aria-label`                                         |
| Primary navigation                         | `WorkspaceShell` navbar `NavLink`; active item uses `aria-current="page"`                                                  |
| List filters/search                        | Above the list inside its card, only when there is data to filter                                                          |
| Empty state                                | Replaces the content area with `EmptyState`; hide unusable controls                                                        |
| No-match state                             | Keeps the search input visible and shows a dimmed explanation in place of results                                          |
| Form fields                                | Single-column `Stack`; label above input, inline validation error below it                                                 |
| Form actions                               | `Group` at the bottom; destructive action on the left as subtle red, Cancel then primary submit on the right (`ml="auto"`) |
| Destructive confirmation                   | `Modal` with consequence copy, Cancel (`variant="default"`) left and red confirm `Button` right                            |
| Storage/root form failure                  | Inline `Alert` at the top of the form; preserve draft and allow retry                                                      |
| Transient success                          | `showToast` after completion; never the sole feedback for failure                                                          |
| Loading                                    | Route `loading.tsx` or `LoadingState` in the content area                                                                  |
| Recoverable page error                     | `ErrorState` or route `error.tsx` with retry where a handler exists                                                        |

## Page and section patterns

### Page header

Use `PageHeader` from `components/shared/page-header.tsx`: title, optional
description and an `actions` slot. Keep one primary action per view in the
actions slot (solid `Button` with a Lucide icon); demote secondary actions to
`variant="light"` or `variant="default"`. At narrow widths the actions wrap below
the title instead of overlapping it.

### Master-detail (Items)

Use AdaptiveSplitView. Keep a full list and detail on wide screens. On narrow screens show a single step, restore focus and preserve the search on return. Cap long lists without forcing empty height.

### Settings and grouped controls

`features/settings/components/settings-page.tsx` uses one card with sections:
`Title order={2} size="h3"`, dimmed description, control, then `Divider`. Give
every control an accessible name from a visible label or `aria-label`. Controls
such as `SegmentedControl` and `Select` use width constraints at narrow widths.

### Additional surface blueprints

Apply the standard page blueprint first, then the matching surface recipe:

- **List or filtered collection:** header with search/filter row directly above
  the list card; search stays visible while results are filtered; keep selected
  row state distinct from hover; show count only when it clarifies scope.
- **Overview/dashboard:** one `PageHeader`; top row of at most 2-3 summary cards
  on `SimpleGrid` (`base: 1`, `md: 2` or `md: 3`); detail sections below in
  full-width cards; each card has one title and one primary action at most.
- **Data table:** wrap in `ScrollArea` or card with horizontal scroll at narrow
  widths; keep row actions in an overflow `Menu` with accessible names; never
  hide the primary action or key identifier at 390px.
- **Settings or preferences:** single card per settings group; section title +
  dimmed description + control + `Divider`; immediate-apply controls show
  transient confirmation via `showToast` only when persistence is non-obvious.
- **Auth/onboarding form:** centered narrow `Container` (`size="sm"`) with one
  primary submit, inline field errors and a visible recovery/help link; no
  global navigation competition while the user is completing the task.
- **Multi-step wizard:** show current step, completed/disabled steps and a
  persistent Back/Next action row at the bottom; preserve draft values when
  moving backward and validate only the current step before advancing.
- **Destructive or permission confirmation:** explain the consequence in the
  modal body, keep Cancel as default focus/escape path and name the confirm
  button with the action; never style a non-primary destructive action as a
  solid primary button before confirmation.

## State and feedback recipes

Design every relevant state before styling:

- **Loading:** use `LoadingState` or the route `loading.tsx`; route loaders use
  `role="status"` with polite announcements and mark the spinner decorative.
- **Empty:** use `EmptyState` (`components/shared/empty-state.tsx`) with a Lucide
  icon in a `ThemeIcon`, title, explanation and one recovery/primary action.
  Hide controls that cannot act on empty data.
- **No results:** keep the search input and explain the outcome with a short
  dimmed message; do not present it as a first-use empty state.
- **Error:** use `ErrorState` for recoverable failures with a retry action when a
  handler exists. Keep form/storage errors inline with an `Alert`; the root
  `error.tsx` and `global-error.tsx` boundaries handle unrecoverable failures.
- **Success and transient feedback:** call `showToast` from `lib/notifications.ts`
  for completed actions. Toasts never replace persistent inline validation or
  error recovery. Mount the single `Notifications` root in `AppProviders`.
- **Destructive confirmation:** use a `Modal` with the affected item, consequence
  text, Cancel and a red confirm action. Return focus to the trigger after
  Escape or cancel and keep a failed deletion retryable inside the dialog.
- **Interactive states:** rely on Mantine hover, focus-visible, active, selected
  and disabled treatments; do not remove focus outlines. Current navigation uses
  `aria-current="page"` plus a distinct active style.

## Forms

- Use React Hook Form with `Controller` + Mantine inputs and Zod schemas via
  `zodResolver` (`features/items/components/item-form.tsx`).
- Every field has a translated label; placeholders are examples, not labels.
  Validation errors come from field state, are shown inline and are announced via
  `aria-invalid` plus the input's accessible description.
- Disable inputs and actions while pending; show `loading` on the submit action;
  keep a clear Cancel/primary action hierarchy and support Enter submission.
- Storage/root failures preserve the draft, show an inline `Alert`, and allow
  retry without clearing user input. Focus the first invalid field on submit.
- Do not use toasts as the only validation or save-failure signal.

## Token catalog

Tokens live in `styles/theme.ts` and `styles/tokens.css`; the tables below
describe their semantic roles. Custom component styles live in imported
`*.module.css` modules; lint enforces the constraints in
[the design-system rule](../.agents/rules/design-system.md).

### Spacing, radius, typography and color

- Use semantic CSS variables from styles/tokens.css for spacing, text, color and geometry. Resolve theme choices using config/design.json and brand overrides. Preserve control variants and sizes in shared patterns.
- Define product focus, validation and selection states in both schemes. Use document contrast overrides for secondary text.

### Elevation, depth and layering

- Card border/elevation comes from the active profile defaults (`mantine-default`:
  bordered, no shadow; `material-inspired`: elevated `sm` shadow, no border).
  Use Mantine's `shadow` scale only when an element must visibly float above the
  page; do not add custom box shadows.
- Overlays (menus, modals, notifications) come from Mantine portal components
  with their built-in elevation and ordering; never set custom `z-index`.
- Keep one light direction and avoid stacking shadows on static content.

### `uiTokens` for icons, motion, layout and feedback

Import these from `@/styles/theme`; do not duplicate numeric literals in UI
source.

| Group       | Tokens                                                                | Use                                                                                 |
| ----------- | --------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `icons`     | `detail: 14`, `control: 16`, `action: 18`, `feature: 22`, `empty: 24` | Menu/indicators, buttons/search, shell controls/alerts, feature tiles, empty states |
| `iconTiles` | `compact: 34`, `feature: 44`, `empty: 52`                             | `ThemeIcon` sizes for compact rows, feature cards, empty states                     |
| `motion`    | `fast: 150`, `normal: 250`, `slow: 350` (ms)                          | Feedback transitions; notifications use `normal` and `0` with reduced motion        |
| `layout`    | `headerHeight: 60`, `navbarWidth: 232`, `compactNavbar: 192`          | Shell and shared component dimensions                                               |
| `feedback`  | `toastLimit: 4`, `toastAutoClose: 5000`                               | Single notifications root and `showToast`                                           |

- Icons come only from `lucide-react`, imported with meaningful aliases
  (`FileText as FileTextIcon`). Decorative icons are hidden from assistive tech;
  icon-only controls need a translated `aria-label` and `title`; the design-system
  rule governs allowed icon sources.
- Use Motion only when it clarifies state or flow. Files importing Motion must
  use `useReducedMotion` or `MotionConfig reducedMotion`; never make task
  completion depend on animation.
- Density is standard by default. Use Mantine `size="sm"`/`"xs"` for compact
  tables or toolbars only with a documented reason; keep primary actions and
  touch targets at least 24x24 CSS px (44px preferred for primary touch
  targets). Do not scale components with custom CSS.
- Copy and all accessible labels live in `lib/i18n/locales/{en,es}/common.json`.
  Follow [the content and UX guide](content-and-ux.md). Keep both locales aligned
  (keys and interpolation variables) and run `npm run check:i18n`; copy guards
  are enforced by the design-system rule.

## Approved deviations

Material deviations from these conventions must be recorded here with location,
reason and verification evidence before or with the change. There are currently
no active deviations; the providerless root fallback keeps its styles in
`app/global-error.module.css` under the normal style-module rule.

No file may opt out of `project/design-system` without updating this registry
and the design-system rule.

## Accessibility checklist

Check every affected route/state:

- One main landmark per view and logical heading order. Page titles use
  `PageHeader` (an `h1`); section titles use `order={2}`.
- Landmarks, navigation, buttons, inputs, dialogs and status/alert regions have
  correct roles and accessible names.
- Full keyboard path works in visual order; overlays trap focus while open,
  close with Escape, and return focus to the trigger.
- Focus-visible styling is present and not obscured.
- Normal text contrast is at least 4.5:1; large text and essential UI boundaries
  at least 3:1. Color is never the only signal for state or errors.
- Content remains usable at 390px wide and when text is zoomed or localized to
  longer Spanish strings.
- Motion respects reduced-motion preferences and animations do not block input
  as required by the design-system rule.

## Verification and evidence

After implementation, run the checks required by
[verification rules](../.agents/rules/verification.md#ui-and-ux-verification).
Use the browser or Playwright to inspect the affected routes and states at the
target widths and themes. Record evidence in the response or PR:

- Routes/states verified and what was observed.
- Widths checked (390, 768, 1280 and wide) and themes (light, dark).
- Keyboard/focus path and any overlay behavior checked.
- Commands run with actual results, including `npm run ui:audit` when runtime
  audit is available (`.ui-audit/report.md` captures axe, overflow, console and
  screenshot evidence for the active language, route, state, viewport and theme combinations).
- What could not be verified (for example no browser runtime or native device).

A checklist, source inspection or single screenshot is not proof of visual,
keyboard or accessibility correctness; state limitations instead.

## Anti-patterns

- Hardcoded colors, inline style props or style-bearing props defined outside
  an imported `*.module.css` module, raw numeric/length spacing props or one-off
  spacing/radius/font values.
- Raw fixed dimensions (`size={18}`, `maw={420}`) instead of `uiTokens` or
  relative layout values.
- Hardcoded JSX text/copy props instead of i18next resources.
- Recreating buttons, inputs, menus or modals instead of using Mantine
  components and their keyboard behavior.
- A second icon library, inline SVG icons or external design-system
  package/token layer.
- Motion without reduced-motion handling.
- Hiding errors in a toast only, or showing a generic message without recovery.
- Building only the happy path and skipping empty, loading, error or long-copy
  states.
- Adding a new page shell or changing navigation before the feature pattern is
  clear.
