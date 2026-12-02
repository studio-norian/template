# Design System Contract

Defines how `how-design` relates to the implemented design system. Read this when:

- Defining or changing tokens, scales, component patterns or design criteria.
- Resolving a disagreement between the skill and the installed Mantine theme.
- Onboarding an agent or reviewer to the project's design authority.
- Reviewing whether a design change belongs in the skill, the theme or a component.

## Authority model

`how-design` is the authoritative source for **design intent and review criteria**.
It is not a component library, a token file or a replacement for implementation.
Mantine is the authoritative source for **implemented tokens, components and runtime
behavior**.

| Domain | Authoritative source | Artifact |
| --- | --- | --- |
| Design principles, hierarchy, spacing logic, type roles, color roles, depth, imagery, states, component recipes, audit criteria | `how-design` | This skill and its references |
| Implemented spacing, color, typography, radius, shadow and breakpoint values | Mantine theme and project CSS variables | `styles/`, `theme`, `providers/` |
| Component APIs, props, composition and accessibility behavior | Installed Mantine components | Source and component tests |
| User-facing copy and localization | i18next resources, with `how-design` tone guidance | `lib/i18n/locales/` |
| Icons and motion | Lucide and Motion, with `how-design` hierarchy guidance | Installed packages and source |
| Visual, interaction and accessibility evidence | Browser checks, tests and project rules | Screenshots, test output, audit reports |

## What the skill owns

`how-design` owns decisions such as:

- Which element is primary, secondary or tertiary.
- Whether a layout should be fixed, fluid or max-width constrained.
- Which type role a piece of text serves and how it should be emphasized.
- Which color role a surface or action uses.
- Whether elevation, overlap or a background difference communicates depth.
- How empty, loading, error, selected and disabled states should read.
- Which audit finding is a blocker, major, minor or nit.
- Which component recipe applies to a common surface.

It does **not** own:

- The actual value of `theme.spacing.md`, `theme.colors.blue[6]` or
  `theme.shadow.md`.
- Mantine prop names, component internals or package versions.
- The final contrast measurement, keyboard behavior or screen-reader result.
- Brand assets, legal copy or product-specific terminology.

## Token mapping

The skill uses semantic roles and fallback scales. The implemented project uses
Mantine theme values and CSS variables. Map decisions, not raw numbers:

| Design decision | Implementation source | Rule |
| --- | --- | --- |
| Spacing rhythm | `theme.spacing`, `Stack`, `Group`, `Grid` | Use the installed scale; the skill scale is only a fallback |
| Color role | `theme.colors`, CSS variables, `useComputedColorScheme` | Use semantic roles; verify light and dark |
| Type role | `theme.fontSizes`, `theme.lineHeights`, `theme.headings` | Use installed sizes and line-heights |
| Radius | `theme.radius` | Use the project's radius language |
| Elevation | `theme.shadow`, `Paper`, portal components | Use the installed shadow scale |
| Breakpoints | Mantine breakpoints and project CSS | Do not invent a second breakpoint system |
| Content width | `Container`, max-width tokens or layout primitives | Prefer existing layout contracts |

Rules:

1. If the project has a token for the role, use it. Do not copy a numeric example
   from this skill into application code.
2. If the project has no token, add one to the theme or CSS variable layer with a
   clear name and owner. Do not add a one-off value.
3. If the skill's example scale and the project token disagree, the project token
   wins for implementation. Update the skill only if the underlying principle is
   stale or the example is misleading.
4. Never create a parallel `how-design` token layer. The skill may describe roles
   and fallbacks; it must not become a second theme.

## Conflict resolution

Use this order:

1. **Project rules, specs and ADRs.** Hard product and governance constraints.
2. **Verified accessibility and runtime behavior.** A visual preference never
   overrides unreadable contrast, broken keyboard flow or a supported viewport
   failure.
3. **Installed Mantine API and theme.** The implementation must be buildable and
   consistent with the existing system.
4. **`how-design` criteria.** Apply the design intent, hierarchy and audit rubric.
5. **Generic examples in the skill.** Use these only as fallbacks.

A conflict is resolved, not hidden:

- If the implementation cannot express the design intent, document the deviation
  and fix it when the implementation can be changed.
- If the design intent conflicts with a hard product or accessibility constraint,
  update the skill or record the exception.
- If the skill has drifted from the implemented system, the theme and verified
  behavior win for what exists; open a change to align the skill.
- Never silently mix two token systems or two component libraries.

## Change process

Use the smallest change that resolves the problem:

| Change | Update | Verify |
| --- | --- | --- |
| Design principle or audit criterion | `how-design` reference | Cross-check against the contract and existing recipes |
| Token value or scale | Mantine theme or CSS variables | Contrast, light/dark, component snapshots or browser check |
| New component pattern | Mantine composition and `use-mantine` | Keyboard, focus, states and responsive behavior |
| Reusable visual pattern | `component-recipes.md` | Compare with the installed component and token map |
| Accessibility rule | Project rules and verified behavior | Browser/keyboard/contrast evidence |
| Breaking design-system decision | ADR when the project rules require it | Accepted decision, state update, index links |

Do not update a token in the skill and the theme separately. Choose the owning
layer, make the change there, and update the mapping only if the role changed.

## Review contract

UI/UX reviewers use this skill as the design rubric, but must ground findings in
the actual interface and project constraints.

- Cite the relevant skill section or audit pass.
- State the user consequence: attention, readability, grouping, contrast,
  discoverability, consistency or effort.
- Include evidence: screenshot, viewport, state, measured contrast or interaction.
- Classify severity with the audit playbook; do not inflate preferences.
- Do not claim accessibility conformance or visual correctness from a checklist
  alone.
- Record a missing browser, skill or runtime check as a limitation, not a pass.

## Drift prevention

- Keep token values in the theme, not in the skill. The skill contains examples
  and fallbacks, not the canonical values.
- When a token changes, check whether a skill example or component recipe now
  teaches the wrong value.
- When a new component pattern becomes reusable, add a recipe only after the
  Mantine composition is stable.
- When a skill and theme conflict, resolve it through the order above and record
  material deviations.
- Review the authority model whenever a new design-system dependency, MCP or
  component library is proposed.

## Definition of done

A design-system change is complete when:

- The owning layer was updated: skill for intent, theme for tokens, Mantine for
  components.
- The mapping remains valid and no parallel token was introduced.
- Light/dark, responsive and relevant state checks were performed.
- Accessibility behavior was verified where the change affects it.
- The project's required checks pass.
- Any material deviation or unresolved limitation is recorded.

## Related references

- [SKILL.md](../SKILL.md) for the core workflow and decision tables.
- [Audit playbook](audit-playbook.md) for severity and review output.
- [Component recipes](component-recipes.md) for applied patterns.
- [Use Mantine](../../use-mantine/SKILL.md) for the installed component contract.
