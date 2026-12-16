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

Use theme values, Mantine props/CSS variables and existing patterns. If a
semantic token is missing, add it to `styles/theme.ts` or `app/globals.css`
deliberately; never add a parallel token system. Standard layout and visual
roles use Mantine token props directly; component-specific custom style values
live in an imported `*.style.ts` (or `*.style.module.css`) module, never inline
in JSX or scattered in component files. The hard constraints live in
[the design-system rule](../.agents/rules/design-system.md) and are enforced by
the `project/design-system` ESLint rule.

## Layout and responsiveness

### Spacing token decision table

The project spacing scale is Mantine's scale plus the `xxs` token added in
`styles/theme.ts`. Spacing props (`gap`, `p*`, `m*`) accept only these token
names (`auto` is additionally allowed for margins). Raw numbers such as
`gap={4}` or raw lengths such as `p="16px"` are lint errors.

| Token | Value | Mandatory use                                                                       |
| ----- | ----- | ----------------------------------------------------------------------------------- |
| `xxs` | 4px   | Title + description, label + helper, tight icon + text pairs                        |
| `xs`  | 10px  | Compact header/toolbar groups, scroll-area inner padding                            |
| `sm`  | 12px  | Button/action groups, icon + label in controls, list headers                        |
| `md`  | 16px  | Form field stack, card content groups, list stack                                   |
| `lg`  | 20px  | Card padding (`padding="lg"`), grid gap, settings section stack, `AppShell` padding |
| `xl`  | 32px  | Page root between sections, vertical padding of empty/loading areas                 |

Use `gap` on `Stack`/`Group`/`Grid` instead of margins; `ml="auto"` is the only
margin exception, used to push a form action group to the right. If a role is
not in this table, reuse the nearest existing token and pattern instead of
inventing a value.

### Structural rules

- Workspace routes render inside `WorkspaceShell`'s `AppShell.Main` with
  `padding="lg"`. The header is fixed at 60px; the navbar is 260px at the `sm`
  breakpoint and collapses to a mobile `Burger` drawer.
- Page roots use `Stack gap="xl"`. Sections use smaller `Stack` gaps from the
  decision table.
- Content surfaces use Mantine `Card` with `padding="md"` or `"lg"` and no
  manual `withBorder`/`radius`/`shadow` props: the active style profile supplies
  Card defaults and `defaultRadius`. Avoid custom card shadows or radius values.
- Use `SimpleGrid` or `Grid` with Mantine breakpoint objects, starting from one
  column at `base`. Forms and reading content stay constrained rather than
  stretching across the full window.
- Verify 390px, 768px, 1280px and a wide desktop. No horizontal scroll, clipped
  text or hidden controls; long English and Spanish strings wrap without
  breaking actions. The critical E2E journeys include deterministic
  no-horizontal-overflow assertions.
- Light and dark themes both use Mantine's color scheme attributes; verify
  surfaces, borders, dimmed text, focus rings and semantic colors in both.

### Standard page blueprint

```tsx
<Stack gap="xl">
  <PageHeader title={t("...")} description={t("...")} actions={primaryAction} />
  <Card padding="lg">
    <Stack gap="lg">{groupsAndControls}</Stack>
  </Card>
</Stack>
```

Every workspace page follows this order: page header first, then content
sections/cards in reading order. Cards are separated by `Stack gap="xl"` (via the
page root) or a `Grid`/`SimpleGrid` with `gap="lg"`; inside a card use
`Stack gap="lg"` between groups and `gap="md"` inside a form or list.

### Placement decision table

| Element                                    | Required location and pattern                                                                                                       |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------- |
| Page title, description and primary action | `PageHeader`; one solid primary `Button` with a Lucide `leftSection` icon in `actions`                                              |
| Secondary page actions                     | `PageHeader` `actions`, `variant="light"` or `"default"`                                                                            |
| Global utilities (theme, language)         | `WorkspaceShell` header right, icon-only `ActionIcon` with translated `aria-label`                                                  |
| Primary navigation                         | `WorkspaceShell` navbar `NavLink`; active item uses `aria-current="page"`                                                           |
| List filters/search                        | Above the list inside its card, only when there is data to filter                                                                   |
| Empty state                                | Replaces the content area with `EmptyState`; hide unusable controls                                                                 |
| No-match state                             | Keeps the search input visible and shows a dimmed explanation in place of results                                                   |
| Form fields                                | Single-column `Stack gap="md"`; label above input, inline validation error below it                                                 |
| Form actions                               | `Group gap="sm"` at the bottom; destructive action on the left as subtle red, Cancel then primary submit on the right (`ml="auto"`) |
| Destructive confirmation                   | `Modal` with consequence copy, Cancel (`variant="default"`) left and red confirm `Button` right                                     |
| Storage/root form failure                  | Inline `Alert` at the top of the form; preserve draft and allow retry                                                               |
| Transient success                          | `showToast` after completion; never the sole feedback for failure                                                                   |
| Loading                                    | Route `loading.tsx` or `LoadingState` in the content area                                                                           |
| Recoverable page error                     | `ErrorState` or route `error.tsx` with retry where a handler exists                                                                 |

## Page and section patterns

### Page header

Use `PageHeader` from `components/shared/page-header.tsx`: title, optional
description and an `actions` slot. Keep one primary action per view in the
actions slot (solid `Button` with a Lucide icon); demote secondary actions to
`variant="light"` or `variant="default"`. At narrow widths the actions wrap below
the title instead of overlapping it.

### Master-detail (Items)

`features/items/components/items-page.tsx` is the reference pattern: a responsive
`Grid` with list and detail `Card`s (`base: 12`, split at `md`), selection with
`NavLink` (`active`, `variant="light"`), search shown only when items exist, and
empty/no-match states distinguished from each other. Keep list and form state
separate; one primary action creates a new item.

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

All tokens live in `styles/theme.ts` and `app/globals.css`; the tables below
describe their semantic roles. Custom component styles live in imported
`*.style.ts` modules; lint enforces the constraints in
[the design-system rule](../.agents/rules/design-system.md).

### Spacing, radius, typography and color

- Spacing: use only the decision table above (`xxs`, `xs`, `sm`, `md`, `lg`,
  `xl`; `auto` margins only).
- Radius: the active profile's `defaultRadius` controls cards, controls and
  inputs (Mantine scale: `xs` 2px, `sm` 4px, `md` 8px, `lg` 16px, `xl` 32px).
  Do not pass explicit `radius` to Cards/controls; use `xl` only for round/pill
  elements such as `EmptyState`'s `ThemeIcon`.
- Typography: family and heading weight come from the active profile (default:
  system sans, headings 600). Mantine sizes: `xs` 12, `sm` 14, `md` 16, `lg`
  18, `xl` 20; heading roles `h1` 34px, `h2` 26px, `h3` 22px, `h4` 18px with
  Mantine line-heights. Use `Title order`/`size` and `Text size`/`fw` props;
  never one-off CSS sizes.
- Color: primary color/shade comes from the active profile (default: `blue`
  shade 8 light/dark). Success `green`, info `blue`, danger/error `red`, neutral
  `gray`; occasional `grape` only for the secondary Home destination.
  Dimmed/placeholder text uses the contrast overrides in `app/globals.css`.
  Never use color as the only status cue.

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

| Group       | Tokens                                                                                                         | Use                                                                                 |
| ----------- | -------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `icons`     | `detail: 14`, `control: 16`, `action: 18`, `feature: 22`, `empty: 24`                                          | Menu/indicators, buttons/search, shell controls/alerts, feature tiles, empty states |
| `iconTiles` | `compact: 34`, `feature: 44`, `empty: 52`                                                                      | `ThemeIcon` sizes for compact rows, feature cards, empty states                     |
| `motion`    | `fast: 150`, `normal: 250`, `slow: 350` (ms)                                                                   | Feedback transitions; notifications use `normal` and `0` with reduced motion        |
| `layout`    | `headerHeight: 60`, `navbarWidth: 260`, `emptyStateMaxWidth: 420`, `listMaxHeight: 420`, `selectMaxWidth: 280` | Shell and shared component dimensions                                               |
| `feedback`  | `toastLimit: 4`, `toastAutoClose: 5000`                                                                        | Single notifications root and `showToast`                                           |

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
`app/global-error.style.ts` under the normal style-module rule.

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
  screenshot evidence for 48 route/state/viewport/theme combinations).
- What could not be verified (for example no browser runtime or native device).

A checklist, source inspection or single screenshot is not proof of visual,
keyboard or accessibility correctness; state limitations instead.

## Anti-patterns

- Hardcoded colors, inline style props or style-bearing props defined outside
  an imported `*.style` module, raw numeric/length spacing props or one-off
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
