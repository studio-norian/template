# Design System Rules

## Scope

Read before specifying, implementing or reviewing UI, UX, user-facing copy,
iconography, motion or design-system guidance.

## Rules

- For every UI/UX task in ordinary development, load the local `design-ui-ux`
  skill and follow its workflow before designing, changing or reviewing UI. It
  routes focused changes to their owner and full flows to the detailed workflow.
  Apply `how-design` criteria through the project patterns in
  `docs/ui-patterns.md` and the content rules in `docs/content-and-ux.md`.
- `how-design` is the authoritative project source for design intent and review
  criteria: hierarchy, spacing logic, typography roles, color roles, depth,
  imagery, states, component recipes and audit severity.
- Before implementing UI, define the user, job, primary action, recovery path
  and state inventory: empty, loading, error, success, partial and long content,
  plus hover, focus-visible, active, selected and disabled where relevant.
- Mantine is the authoritative source for implemented tokens, components and
  runtime behavior. Use installed components, theme values and project CSS
  variables for spacing, color, typography, radius, elevation and breakpoints,
  and reuse `components/shared` and existing route patterns. Treat the example
  scales in `how-design` as fallbacks only when the project has no value for
  that role.
- Follow the [Norian contract](../../docs/norian-design.md). Select the product profile in config/design.json. Keep product choices outside shared themes.
- No application-authored inline styles. Use imported *.module.css classes. Never pass style, styles, sx, css, vars, presentation shorthands, gap or arbitrary prop spreads. Select documented component variants, accessible behavior and icon sizes via the component API. Use data attributes for states. Imported JS style objects are forbidden. The explicit Mantine HTML bootstrap spread on html preserves hydration.
- Internal library geometry, popup coordinates, theme variables and motion transforms are runtime behavior. Inspect unexpected DOM style attributes and report their source. Do not strip attributes from dependencies.
- Shared roles live in styles/tokens.css. Shared tokens must resolve without product variables. Mantine defaults and icons live in styles/theme.ts. Document behavior lives in app/globals.css.
- Keep product choices in config/design.json, config/brand.json and styles/brand.ts. For product-only CSS roles, create optional styles/brand.css and import it immediately after styles/tokens.css in the local app/layout.tsx. Declare only custom properties there. Scope route-specific values to their surface and support both schemes. Keep selectors for component presentation in CSS Modules.
- Run lint and lint:css. Use Lucide, localized copy and reduced motion.
- Verify UI-visible changes in the running app at 320px, 390px, 768px, 1280px and a
  wide desktop in light and dark themes, including keyboard/focus paths, long
  English and Spanish copy, relevant states and console errors. Report the
  observations and any unverified limitation; source review and a single
  screenshot do not prove visual or accessibility correctness.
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
