# Product design profiles

## How style selection works

Set profile in config/design.json. Choose profile defaults or override density (compact, comfortable, relaxed), navigation (compact, sidebar), radius (xs through xl), typography (system, serif), motion (none, subtle) and appearance (auto, light, dark). Brand theme overrides win. Saved user preferences take precedence over initial appearance. Compact navigation narrows the rail. Density changes grouping, card padding, buttons and table rows. Keep touch targets usable at every density.

## Choosing a new identity

Start with the decision users need to make. Compare two plausible profiles before adopting the starter defaults. Keep an existing product’s identity unless a redesign is requested.

| Decision                        | What to compare in the rendered screen                                              |
| ------------------------------- | ----------------------------------------------------------------------------------- |
| Find a single next step         | First visible action, reading width and amount of surrounding navigation            |
| Compare many values             | Aligned units, grouping, row density and the exception that should be noticed first |
| Understand a sequence           | Continuity, position, transitions and what remains visible after reflow             |
| Review detail before committing | Relative weight of evidence, decision and recovery action                           |

Pick one structural distinction and two supporting visual distinctions. For example, compare a spacious reading column with quiet outlines to a compact workspace using aligned values and stronger section contrast. A screen should remain identifiable with the name hidden and color removed.

The starter accepts `--profile ID`. After generation inspect `config/design.json` and `config/brand.json`. The profile supplies a base theme. Explicit design options override individual defaults and brand.theme is merged last. Check the rendered primary action and background, heading font, card inset and navigation width. The layout loads styles/brand.css last. Verify contrast in both schemes including invalid input and disabled or selected controls.

### Product theme

Choose one source for each palette. For a static theme, set the following keys inside `config/brand.json` → `theme`. This example uses a Nord-inspired Frost scale.

```json
{
  "primaryColor": "nord",
  "primaryShade": { "light": 8, "dark": 9 },
  "colors": {
    "nord": [
      "#F7FAFC",
      "#E8F0F4",
      "#D5E3EA",
      "#BFD5E0",
      "#A2C7D6",
      "#88C0D0",
      "#6F9EB3",
      "#5F89A0",
      "#4C6E99",
      "#3B5A7F"
    ]
  }
}
```

For an existing typed palette, import it in `styles/brand.ts`. Merge it into the exported override to preserve unrelated JSON settings. Keep component defaults here and reference imported CSS Modules through `classNames`.

```ts
const base = brandThemeSchema.parse(settings.theme);
export const brandTheme: MantineThemeOverride = {
  ...base,
  colors: { ...base.colors, ...nordColors },
  primaryColor: "nord",
  primaryShade: { light: 8, dark: 9 },
};
```

Use `uiTokens.colors` for Mantine props. Overriding a family such as red updates its consumers, including destructive actions. In `styles/brand.css` define only custom properties. Bind surfaces and text to the injected families, for example with Nord gray and dark scales.

```css
:root[data-mantine-color-scheme="light"] {
  --mantine-color-body: var(--mantine-color-gray-1);
  --mantine-color-text: var(--mantine-color-dark-9);
}

:root[data-mantine-color-scheme="dark"] {
  --mantine-color-body: var(--mantine-color-dark-8);
  --mantine-color-text: var(--mantine-color-gray-1);
}
```

Use semantic roles such as `var(--surface-canvas)` in CSS Modules. Keep all presentation out of JSX. Older projects should check the local adapter and import `@/styles/brand.css` after globals in their layout. Template sync preserves these local files. Run `npm run brand:check`, typecheck and both lints. Inspect computed colors and contrast on real controls in both schemes.

### Navigation and visual consistency

Treat the profile as initial token values. The product owns its composition. With a supplied reference, trace its destinations, content widths, control placement, typography, color roles and breakpoint changes. Preserve what the user approved. Record what needs adaptation for localization, keyboard or touch. Never transfer another product’s assets, private data or labels.

Start from two real journeys, including the return. Separate destinations, local views and commands. Identify what must stay visible, what can wait for a click and what state must survive a switch. Keep these outcomes fixed while exploring the layout.

Use the following patterns as starting points. There is no preferred order, quota or required pairing with a product category. Combine or invent patterns when the task benefits.

| Pattern              | Creative choices                                                                                                                                                                                        | Test the tradeoff                                                                                                                      |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Sidebar              | Labeled groups, collapsible sections, compact rail with a second panel, or a contextual side panel. Try the workspace switcher at the top, favorites near recent work and account controls at the foot. | Do users need an overview or quick switching? Check long labels, available work width, collapsed names and the reading direction.      |
| Top navigation       | Inline destinations, a second row for local sections, a centered switcher or grouped dropdowns.                                                                                                         | Which labels still fit at zoom? Keep the current location visible when links move into overflow.                                       |
| Click to reveal      | A labeled button opens a small list, anchored popover, slide-out drawer or full-screen directory.                                                                                                       | Can a first-time user discover it? Support keyboard opening, Escape, focus return and dismissal after navigation. Never require hover. |
| Bottom navigation    | Labeled destinations within thumb reach, optionally paired with a separate contextual action.                                                                                                           | Check safe areas, virtual keyboard, the last row and visible focus while scrolling.                                                    |
| Contextual or hybrid | List and detail, breadcrumbs, local tabs inside a section, a searchable switcher or a focused view with a back link.                                                                                    | Check direct entry, back, restored selection and an obvious route out. Avoid duplicate controls for the same trip.                     |

For example, a library could keep collections and saved searches in a sidebar, give the catalog the full width under subject links, or open a collection picker from the current title. If a sidebar is required, compare a persistent tree with pinned searches against a narrow rail that reveals one collection at a time. Each changes what users can see or reach. A mirrored layout alone offers little evidence.

Choose mobile behavior independently. A sidebar may become a drawer, a short list of peer links or a drill-down view. Preserve familiar names, location and return behavior. Use ordinary links for destinations and a button with an expanded state for a disclosure. Reserve application menu semantics for controls that implement the corresponding keyboard behavior.

Choose by frequency, available space and reach. Do not invent destinations for visual variety. Filters and commands belong with their content. Both built-in navigation settings still use a sidebar. For other structures edit the product's `components/layout/workspace-shell.tsx` or `app/(workspace)/layout.tsx` and a local CSS Module. Reuse the registered links, active `aria-current`, language, theme and preferences. Adapt the mobile journey in `testing/e2e/app.spec.ts` to follow the actual path to Settings. A sample burger is replaceable. Keep the destination assertion. If a preference changes meaning, update the Settings label, help text and behavior together. Check the layout reset test and avoid tying locators to obsolete sidebar copy.

### Palette by role

Compare two palettes against identical content. Specify canvas, foreground, surface, border, primary action and text, selection, focus, status and data marks in light and dark. Derive the accent and neutrals from the brief or reference. A preset name does not fix the hue. Reject unintentional starter colors, including on secondary screens. If contrast fails, try another shade of the chosen hue before switching families.

The teal scale in the shared theme is a starter example. Do not use it as a fallback for an undecided identity. For a blank brief, first propose two brand associations unrelated to the starter and derive a hue and surface treatment from each. Compare their rendered controls. For a reference, sample its actual roles instead. A strong yellow or orange may need dark text or a darker custom action tone. Mantine's deep blue, pink, cyan, violet and grape shades are examples that can support white labels. Verify the resulting pair, including hover. A safe filled button does not guarantee readable subtle text.

Set Mantine colors through `config/brand.json` theme or `styles/brand.ts`. For a custom family define ten shades from light to dark and select scheme-specific primary shades. Map product roles in `styles/brand.css`. Check actual rendered combinations including hover, selected navigation, invalid fields and adjacent data marks. Pair status colors with text or shape. Keep danger distinct from ordinary actions. Follow the [contrast and access criteria](norian-design.md#acceptance).

## Available profiles

| Profile          | Composition                                                |
| ---------------- | ---------------------------------------------------------- |
| professional     | Daily operations with restrained color and clear sections  |
| enterprise-dense | Dense forms, toolbar and aligned tabular comparisons       |
| minimal          | One focused task and compact navigation                    |
| editorial        | Serif hierarchy and generous reading rhythm                |
| consumer         | Rounded actions, progressive disclosure and imagery        |
| premium          | Editorial type and selective imagery with neutral surfaces |
| mobile-first     | Touch-led tasks with separate detail steps                 |
| dashboard        | Linked metrics, shared filters and compact rows            |

## Profile boundaries and aliases

Existing mantine-default, material-inspired, fluent-inspired and minimal-editorial remain available. Profiles supply visual defaults. Agents compose information architecture from the actual task. A profile change does not rewrite product routes or invent content.

## Guidance per profile

Read the guidance array in styles/style-profiles.ts, compare the same task in both themes, verify long copy and validate contrast with the final brand. Keep shared defaults compatible with prior identifiers.

## Built-in palettes

A palette changes colors independently of density, navigation and typography. Run
`npm run project:configure -- --list-palettes` to see the IDs. Preview
`npm run project:configure -- --palette nord --scheme auto --dry-run`, then remove
`--dry-run`. The product owns `palette` in config/brand.json. Select `default` to
restore its existing profile and accent. A saved user preference takes priority
over the initial light, dark or auto scheme.

Use the semantic surface, text, border, focus, action and status variables in
[shared tokens](../styles/tokens.css). The [palette catalog](../styles/palettes.css)
defines the primitives used by those roles. Reserve --palette-accent for decoration.
Use --action-primary on filled controls and --focus-ring for focus. Keep project
overrides in styles/brand.css. Existing projects with a customized layout should
carry over the optional data-palette attribute from app/layout.tsx during sync.

All pairs are UI adaptations. Raw canvas and accent colors are combined with
contrast-adjusted foregrounds, surfaces and controls. Counterparts for families
published primarily for one scheme are local interpretations. For example the
light Oscura, Everblush, Vague, Oceanic Next and Solarized Osaka variants are
adaptations. Do not treat them as official releases.

- Catppuccin uses Latte and Mocha. Rosé Pine uses Dawn and the base dark palette.
- One uses One Light and One Dark. Modus uses Operandi and Vivendi.
- Night Owl pairs Light Owl and Night Owl. Nightfox uses Dayfox by default. Pick
  `nightfox-dawn` for Dawnfox with the same dark Nightfox.
- `dracula` pairs [Alucard and Dracula](https://draculatheme.com/spec).
  `vscode-modern` and `quiet` provide paired light and dark UI colors.

Palette references include [Tinted Theming Base16](https://github.com/tinted-theming/schemes/tree/6f92e2d42f1ecff784a7a7b2e1dc9da00a97b8b6/base16)
and the [iTerm2 color collection](https://github.com/mbadolato/iTerm2-Color-Schemes/tree/cc19557c0e595df97717e9ef11f18dd45855183c/alacritty).
The names identify color inspirations. No external theme runtime is required.
