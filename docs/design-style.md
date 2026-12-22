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

The starter accepts `--profile ID`. After generation inspect `config/design.json` and `config/brand.json`. The profile supplies a base theme. Explicit design options override individual defaults and brand.theme is merged last. Check the rendered primary action and background, heading font, card inset and navigation width. Keep product-specific CSS roles in styles/brand.css and import them from the product layout as described in the [design rules](../.agents/rules/design-system.md). Verify contrast in both schemes including invalid input and disabled or selected controls.

### Navigation and visual consistency

Treat the profile as initial token values. The product owns its composition. With a supplied reference, trace its destinations, content widths, control placement, typography, color roles and breakpoint changes. Preserve what the user approved. Record what needs adaptation for localization, keyboard or touch. Never transfer another product’s assets, private data or labels.

| Task pattern                               | Navigation to compare                                                              | Narrow-screen check                                                 |
| ------------------------------------------ | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| One workspace with occasional preferences  | Direct settings link in a compact header or context menu                           | Return without losing the current selection                         |
| Repeated switching among a few peer spaces | Labeled horizontal links or a bottom bar within safe areas                         | Keep the current destination visible and the last row above the bar |
| Many grouped destinations                  | Persistent grouped sidebar or a collapsible rail with an independent mobile drawer | Restore focus on dismissal and close on route change                |
| Immersive detail or a sequential task      | Contextual back link and local actions or a master-detail layout                   | Preserve drafts, history and a way out                              |

Before selecting a pattern, outline two real trips through the product, including the return. Identify what changes the URL, what changes the current view and what executes a command. Consider hand position, simultaneous comparisons and whether a filter must survive a round trip. Prototype the actual navigation, including return, in at least two structurally different sketches when the shell is undecided. Keep navigation and the above-the-fold task visible in review captures.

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
