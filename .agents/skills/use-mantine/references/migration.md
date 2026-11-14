# Version-Aware Migration

Sources: [v6→v7](upstream/guides-6x-to-7x.md), [v7→v8](upstream/guides-7x-to-8x.md),
[v8→v9](upstream/guides-8x-to-9x.md), [Tiptap 2→3](upstream/guides-tiptap-3-migration.md).

Inspect installed versions and peer ranges first. Update selected Mantine packages
together. Don't upgrade the application just to make a documentation example fit.
The local sources describe the consulted 9.8 site, not a guarantee of npm's latest
release or every project's installed API.

## High-impact v9 changes

| Area | Current contract |
| --- | --- |
| React | 19.2+ required. |
| Peers | Tiptap 3.x and Recharts 3.x where those extensions are used. |
| useForm generics | Second generic is transformed values type, not transform function type. |
| Validation | Standard Schema schemaResolver built into @mantine/form; choose sync/async appropriately. |
| Text/Anchor | Use c; old color prop removed. |
| Typography | Replaces TypographyStylesProvider. |
| Popover/Tooltip | Remove positionDependencies; positioning updates automatically. |
| Collapse | expanded replaces in. |
| Spoiler | defaultExpanded replaces initialState. |
| Grid | gap replaces gutter; rowGap/columnGap and native CSS gap replace negative-margin behavior. |
| Fullscreen | useFullscreenDocument and useFullscreenElement replace old useFullscreen. |
| Mouse | useMouse for ref-bound element; useMousePosition for document. |
| Mutation observer | useMutationObserver ref API; useMutationObserverTarget for explicit target. |
| Storage hooks | No defaultValue means possibly undefined, including read helpers. |
| Headroom | Returns { pinned, scrollProgress }, not a boolean. |
| Theme | defaultRadius md; light variants use solid colors (v8CssVariablesResolver can aid migration). |
| Notifications | Hover pauses all visible timers by default; documented option restores per-notification mode. |

Check renamed hook types such as UseScrollSpyReturnValue and UseStateHistoryValue.
New components/hooks may have arrived after a major's initial release, so matching
only the major version is not enough; inspect exact package exports.

## Earlier migrations

v7 moved from built-in Emotion to CSS-based styling: imports, provider color schemes,
theme APIs, Styles API and component names/props changed substantially. Old `sx`,
createStyles and nested styles patterns need CSS Modules or the explicit Emotion
integration; adding a modern import doesn't make a v6 snippet compatible.

v8 changed date values to strings and introduced extension/peer/API changes described
in its migration guide. Remove assumptions that DatePicker values are Date objects.
Review Carousel/Embla and code-highlight adapter setup instead of relying on older
package behavior. For Tiptap 3, inspect extension exports, StarterKit contents and
command signatures; don't register duplicate link/underline extensions blindly.

## Migration workflow

Inventory actual usages/imports and lockfile → read each intervening guide → update
dependencies/config under project rules → migrate themes/styles/providers → migrate
values/hooks/component props → type-check/build → exercise affected UI and stored data.
Search for removed APIs, but don't mechanically replace similarly named application
fields. Review visual regressions (radius/colors/gaps), form transforms, hydration,
keyboard focus, date boundaries and extension behavior. Report unverified native
features separately from web checks.
