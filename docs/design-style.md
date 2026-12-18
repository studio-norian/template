# Product design profiles

## How style selection works

Set profile in config/design.json. Choose profile defaults or override density (compact, comfortable, relaxed), navigation (compact, sidebar), radius (xs through xl), typography (system, serif), motion (none, subtle) and appearance (auto, light, dark). Brand theme overrides win. Saved user preferences take precedence over initial appearance. Compact navigation narrows the rail. Density changes grouping, card padding, buttons and table rows. Keep touch targets usable at every density.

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
