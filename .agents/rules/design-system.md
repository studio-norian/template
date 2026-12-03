# Design System Rules

## Scope

Read before specifying, implementing or reviewing UI, UX, user-facing copy,
iconography, motion or design-system guidance.

## Rules

- `how-design` is the authoritative project source for design intent and review
  criteria: hierarchy, spacing logic, typography roles, color roles, depth,
  imagery, states, component recipes and audit severity.
- Mantine is the authoritative source for implemented tokens, components and
  runtime behavior. Use installed components, theme values and project CSS
  variables for spacing, color, typography, radius, elevation and breakpoints.
  Treat the example scales in `how-design` as fallbacks only when the project has
  no value for that role.
- Never add or import an external design-system package, token layer, icon set or
  runtime. Design guidance is local; do not reintroduce an external design-system
  MCP without an explicit project decision.
- Resolve conflicts in favor of project constraints, installed Mantine contracts
  and verified accessibility behavior. Document material deviations rather than
  silently mixing systems. The ownership matrix and change process live in
  [the design system contract](../skills/how-design/references/design-system-contract.md);
  do not duplicate token values in the rule or the skill.
- UI/UX specifications and reviews should apply `how-design` and record material
  design decisions or limitations. Do not claim visual correctness or
  accessibility conformance from a checklist alone.
- Transient feedback uses the single `@mantine/notifications` root and the project
  `showToast` helper. Toasts complement persistent inline validation and error
  states; a toast must never be the only place a failure appears.
