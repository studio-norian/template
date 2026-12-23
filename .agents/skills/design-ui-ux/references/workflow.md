# Detailed workflow

## Purpose and Scope

End-to-end UI/UX procedure for ordinary project tasks. It combines the design
intent rubric in [how-design](../../how-design/SKILL.md) with the project's
implementation patterns in [UI patterns](../../../../docs/ui-patterns.md), Mantine
tokens/components and runtime verification.

Use it for new screens, multi-step flows and full UI/UX reviews. Design
criteria live in `how-design`, implemented tokens/components live in Mantine and
the project theme, and hard constraints live in
[the design-system rule](../../../rules/design-system.md).

## Inputs and Prerequisites

- Read the request, [the design-system rule](../../../rules/design-system.md),
  relevant rules and [application state](../../../state/app.md).
- Read [UI patterns](../../../../docs/ui-patterns.md),
  [content and UX guide](../../../../docs/content-and-ux.md), and
  [design style profiles](../../../../docs/design-style.md) before choosing or
  changing visual style; read the affected route, components, tests and locale
  files.
- Establish the user, their job, the primary action, success and recovery paths.
  Ask one focused question when a missing product decision changes the outcome;
  otherwise state a reasonable assumption and proceed.
- Check which verification tools are available: typecheck, lint, unit tests,
  critical E2E and a browser/Playwright capability for visual checks. If no
  browser runtime is available, record the limitation; never claim visual
  correctness from source inspection.

## Reference Routing

| Resource | Read when |
| --- | --- |
| [how-design](../../how-design/SKILL.md) | For design intent, hierarchy, spacing, type, color, depth, states, finishing and review severity. |
| [UI patterns](../../../../docs/ui-patterns.md) | For project tokens, shared components, page/state/form/feedback patterns, approved deviations and evidence format. |
| [Content and UX guide](../../../../docs/content-and-ux.md) | For actors, flows, per-view state coverage, voice, message patterns and copy rules. |
| [Design style profiles](../../../../docs/design-style.md) | Choosing, switching or adding a visual style preset, personality or profile-controlled theme values. |
| [Calibration](calibration.md) | Measuring review/design quality, evaluating a model or checking skill/pattern drift with the benchmark. |
| [use-mantine](../../use-mantine/SKILL.md) | Choosing Mantine components, theme values, styles or accessibility contracts. |
| [use-i18next](../../use-i18next/SKILL.md) | Adding or changing user-facing copy, locales, interpolation or RTL-sensitive layout. |
| [use-lucide-icons](../../use-lucide-icons/SKILL.md) | Adding, sizing or labeling icons. |
| [use-motion](../../use-motion/SKILL.md) | Adding or changing animation, transitions or gestures. |
| [use-react-hook-form](../../use-react-hook-form/SKILL.md) | Building or changing validated forms. |
| [use-zod](../../use-zod/SKILL.md) | Changing form or data schemas and validation messages. |
| [use-playwright](../../use-playwright/SKILL.md) | Writing E2E assertions or browser evidence. |

Load only the `how-design` reference routed by the current bottleneck:
process and personality, hierarchy, layout and spacing, typography, color,
depth, images, finishing touches, component recipes, audit playbook or quick
reference. Resolve those paths relative to the `how-design` skill directory.

## Workflow

1. **Frame the feature.** Name the user, job, primary action, success outcome,
   recovery path and out-of-scope items. Inventory data, controls, copy and
   states before composing.
2. **Inventory flows and states.** Walk entry, primary path, back/cancel,
   validation, failure, empty, loading, success, partial and long-content cases.
   Identify hover, focus-visible, active, selected and disabled treatments and
   keyboard order. Keep at most one primary action per view.
3. **Choose the direction.** Keep the current product profile for routine work. For new products follow the [scope routing](../SKILL.md#workflow). End standalone exploration after prototype review. For an existing
   surface, apply the
   [audit playbook](../../how-design/references/audit-playbook.md). Reuse the
   closest pattern from `docs/ui-patterns.md` before inventing a new one.
4. **Map to the project system.** Use Mantine tokens/components, shared
   components and the required behaviors in `docs/ui-patterns.md`, the
   copy rules in `docs/content-and-ux.md` and the active profile in
   `config/design.json`. Preserve the selected composition when mapping it to components. The starter placement examples are optional. Follow the hard constraints in
   [the design-system rule](../../../rules/design-system.md), including its
   `*.module.css` module convention for custom styles. If a semantic token is missing,
   add it deliberately to the theme or CSS layer.
5. **Implement semantically.** Use real headings in order, labels, buttons and
   landmarks; preserve visible focus, keyboard operation, target sizes, error
   announcements, non-color cues, reduced motion, responsive layout at narrow
   widths and light/dark theme support. Keep validation and failure feedback
   inline; toasts only confirm transient success.
6. **Verify in the running UI.** Use the project browser or Playwright setup on
   the affected routes and states at 320px, 390px, 768px, 1280px and a wide desktop in
   light and dark themes. Check keyboard path, focus entry/return, overflow,
   long English and Spanish copy, empty/error/loading states and console
   failures. For simulated transactions, disclose the simulation before the
   user commits. After a conflict, try the nearest and last available option.
   Verify return from a nonzero scroll offset with the same filter and item.
   If all records fit, report scroll restoration as untested.
   Measure contrast for normal text (4.5:1) and large or essential UI
   (3:1). Run the checks required by
   [the verification rule](../../../rules/verification.md#ui-and-ux-verification).
7. **Report evidence.** Deliver changed files, hierarchy decisions, token and
   pattern choices, state inventory, commands actually run, browser and
   screenshot observations, and unverified limitations.

## Expected Output

For implementation: the working UI plus a concise design summary (user and job,
primary action, hierarchy, state inventory, tokens/patterns reused) and
verification notes (routes, widths, themes, states, keyboard checks, commands and
limitations).

For review: prioritized findings using the audit playbook severity, each with
user consequence, evidence, specific fix and affected route/state. Start with
the three highest-leverage changes, state what already works and what could not
be assessed.

## Verification and Completion

- For application changes run `npm run typecheck`, `npm run lint`, `npm run lint:css`, `npm run format:check`,
  `npm run check:i18n`, relevant `npm run test:unit` tests and
  `npm run test:e2e:critical` when a product journey or its behavior changes.
- For UI-visible changes, run `npm run ui:audit` when Playwright Chromium is
  available and fix serious/critical axe violations, overflow, console errors or
  missing captures. Inspect generated screenshots under `.ui-audit/screenshots/`
  and report `.ui-audit/report.md`.
- Observe the running UI at the widths, themes and states above. Static code
  review is not visual verification; one screenshot is not keyboard,
  responsive or accessibility verification.
- `npm run lint` must pass without suppressions: `project/design-system` enforces
  the design-system rule for tokens, `*.module.css` modules, copy, icons and motion.
- Report which checks ran and which were impossible. Never present a checklist
  as proof of visual or accessibility correctness.

## Failure and Recovery

- **Vague request ("make it look better").** Ask for the user, job and primary
  action if unknown; otherwise audit hierarchy and spacing first, not colors.
- **No browser or screenshot access.** Verify statically and through tests,
  state the missing runtime evidence and do not claim visual correctness.
- **Theme token conflict.** Keep Mantine and theme values plus verified
  accessibility behavior; document any deviation per the design-system rule
  instead of adding a one-off value.
- **Accessibility conflicts with visual intent.** Fix function first: contrast,
  non-color cue, keyboard flow or target size, then adjust visual treatment.
- **Too many issues.** Fix hierarchy and grouping first, then readability and
  contrast, state coverage, depth and decoration last.

## Example

Request: "Add an empty state and improve the Items page layout."

Expected behavior: inspect the existing Items flow and shared components, reuse
`PageHeader`, `EmptyState` and Mantine patterns, define the primary action and
states, implement with tokens and i18n, verify in the browser at narrow and
desktop widths in both themes, run the required commands and report the
evidence and limitations.
