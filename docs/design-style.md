# Design Style Profiles

Read when choosing, changing or reviewing the template's visual direction,
personality, theme values or style presets. Structural UX patterns, copy rules
and accessibility remain owned by [UI patterns](ui-patterns.md),
[content and UX guide](content-and-ux.md) and the design-system rules.

## How style selection works

The template ships named visual style profiles in `styles/style-profiles.ts`.
The active profile is the single `activeDesignStyle` constant in that file;
`styles/theme.ts` turns it into Mantine theme tokens and `Card` defaults. To
choose a direction, set `activeDesignStyle` to a registered profile id and
verify the UI in the browser. A user request such as "use the
material-inspired style" authorizes changing that constant, updating any
affected documentation and verifying; adding a brand-new profile follows the
same shape as the built-in ones.

Profiles control:

- `primaryColor` and `primaryShade` (light/dark primary action color);
- `defaultRadius` (control and surface corner geometry);
- `fontFamily` and heading weight;
- `Card` defaults (`withBorder`, optional `shadow`);
- personality adjectives and profile guidance.

Shared `uiTokens` in `styles/theme.ts` (icon sizes, `ThemeIcon` tiles, motion
durations, layout dimensions and feedback limits) and spacing, contrast,
accessibility, components and patterns stay constant across profiles unless a
dedicated change updates them. Profiles never add external design-system
packages, fonts requiring downloads, icon libraries or parallel token systems.

## Available profiles

| ID                         | Personality                    | Primary                                | Radius      | Typography                             | Surface / card default                                              |
| -------------------------- | ------------------------------ | -------------------------------------- | ----------- | -------------------------------------- | ------------------------------------------------------------------- |
| `mantine-default` (active) | calm, precise, approachable    | Mantine `blue`, shade 8 light/dark     | `md` (8px)  | System sans, headings 600              | Bordered, no shadow                                                 |
| `material-inspired`        | confident, tactile, systematic | Mantine `indigo`, shade 7 light/dark   | `lg` (16px) | Roboto/system sans stack, headings 600 | Elevated `sm` shadow, no border; filled/tonal/text action hierarchy |
| `fluent-inspired`          | focused, crisp, productive     | Mantine `blue`, shade 7 light / 6 dark | `sm` (4px)  | Segoe UI/system UI stack, headings 600 | Bordered with `xs` shadow; compact productivity surfaces            |
| `minimal-editorial`        | calm, editorial, restrained    | Mantine `blue`, shade 9 light / 7 dark | `xs` (2px)  | Georgia/serif stack, headings 700      | Bordered, no shadow; spacious, restrained composition               |

Inactive profiles are templates: verify contrast, focus, light/dark themes,
390px layout and long Spanish copy with `npm run ui:audit` and the critical E2E
suite after switching. In particular, re-check primary button contrast when
changing `primaryShade` or `primaryColor`.

## Profile boundaries and aliases

A profile is an **inspired visual direction implemented with Mantine**, not an
official port of another design system. For example, `material-inspired` uses
Mantine filled/light/default variants and theme geometry; it does not install
Material Web/MUI, ripple effects or Material-only components. Adding a
framework or styling library requires an explicit project decision and an ADR.

If a requested direction needs a new token or behavior, add it deliberately to
`styles/style-profiles.ts`/`styles/theme.ts` or `app/globals.css`, record any
structural deviation in the approved deviations registry in
[UI patterns](ui-patterns.md), and keep the rules in
[design-system.md](../.agents/rules/design-system.md) satisfied.

## Guidance per profile

- **`mantine-default`:** flat bordered cards, standard density, blue primary
  actions and Mantine defaults for controls.
- **`material-inspired`:** elevated cards with `sm` shadow, larger rounded
  geometry, indigo primary and clear filled/tonal/text action hierarchy.
- **`fluent-inspired`:** crisp 4px geometry, subtle border plus small shadow,
  UI/system typography and compact productivity layouts.
- **`minimal-editorial`:** square-ish 2px geometry, serif typography, flat
  bordered surfaces, restrained blue primary and generous reading rhythm.
