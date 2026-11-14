# Migration, Troubleshooting and Verification

Sources: [v0 → v1](https://lucide.dev/guide/react/migration),
[React Feather migration](https://lucide.dev/guide/react/migration-from-feather),
[releases](https://github.com/lucide-icons/lucide/releases).

## Version 1 migration

The consulted guide removes brand icons including Github, Gitlab, Facebook, Instagram,
LinkedIn, Figma, Framer, Slack, Chromium, Codepen, Codesandbox, Dribbble, Pocket and
RailSymbol. Verify actual installed exports and replace these with intentional assets;
do not assume older aliases restore removed brands. Keep legitimate user assets.

For Feather migration compare package imports, renamed icons, supported props and
accessibility defaults. Similar appearance does not establish drop-in API compatibility.
For any upgrade inspect package release notes and re-check dynamic entry points,
custom IconNode contracts and accessible-name behavior.

## Checks

| Failure / risk | Check |
| --- | --- |
| Missing export | Installed release, canonical name, aliases and removed brands. |
| Invisible icon | Computed color/stroke/opacity/size; dark background; fill overrides. |
| Heavy bundle | Namespace import, full registry, dynamic entry point and chunk inventory. |
| Duplicate announcement | Parent name plus exposed decorative SVG; inspect accessibility tree. |
| Button inaccessible | Real interactive element, localized name, keyboard activation and visible focus. |
| Layout shift | Stable dimensions/fallback for dynamic loading and flex shrink. |
| SSR mismatch | Unstable IDs, client-dependent initial selection or lazy icon availability. |

Type-check real imports and wrapper props, build the changed application, and inspect
the actual control in both schemes and at narrow widths. Exercise pending/disabled,
selected/expanded and RTL states relevant to the task. Test unknown dynamic identifiers
and failed lazy loads if that path exists. For a decorative static icon replacement,
focused visual/type verification is sufficient; avoid tests that merely mirror markup.
Documentation-only maintenance uses check:agents and source/link review.
