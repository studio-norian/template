# Design System Rules

## Scope

Read before specifying, implementing or reviewing UI, UX, user-facing copy,
iconography, motion or design-system guidance.

## Rules

- For every UI/UX task in ordinary development, load the local `design-ui-ux`
  skill and follow its workflow before designing, changing or reviewing UI. It
  applies `how-design` criteria through the project patterns in
  `docs/ui-patterns.md` and the content rules in `docs/content-and-ux.md`; the
  development factory is not required.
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
- Visual direction is selected through a profile in `styles/style-profiles.ts`
  documented in `docs/design-style.md`; switch `activeDesignStyle` (or add a
  profile) instead of scattering visual overrides, and verify the chosen profile
  in browser checks. Profiles never authorize new design-system dependencies,
  downloaded fonts or parallel token layers; structural UX and accessibility
  rules stay unchanged.
- Component styling lives in dedicated style modules, never inline in JSX or in
  arbitrary component files. Component-specific custom style values live in
  `*.style.ts` (or `*.style.module.css` for CSS Modules) and are imported into
  the component. Inline `style` objects or strings and inline
  `styles`/`classNames`/`className`/`css` literals are prohibited; style-bearing
  props may reference only bindings imported from a `*.style` module. Raw style
  values are allowed only inside `*.style.*` modules, shared token/profile files
  (`styles/theme.ts`, `styles/style-profiles.ts`) and global CSS
  (`app/globals.css`). No file, including `app/global-error.tsx`, is exempt.
- Do not use raw color literals, raw numeric/length spacing props (`gap={4}`,
  `p="16px"`), fixed dimension literals (`size={18}`, `maw={420}`), arbitrary
  one-off tokens or hardcoded visible copy in UI source. Spacing props use only
  the project spacing tokens (`xxs`, `xs`, `sm`, `md`, `lg`, `xl`; `auto` is
  allowed for margins) as defined in `docs/ui-patterns.md`; fixed sizes use
  `uiTokens` from `styles/theme.ts`. Icons use only `lucide-react` (no other icon
  packages or inline SVG); copy and accessible labels use i18next resources
  following `docs/content-and-ux.md`; Motion imports must respect reduced motion.
  Add a missing semantic token to the theme or CSS-variable layer deliberately.
  The `project/design-system` ESLint rule enforces these guards.
- Verify UI-visible changes in the running app at 390px, 768px, 1280px and a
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
