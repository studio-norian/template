# Application UI Patterns

Source: [Application UI catalog](ui-catalog.md#application-ui), 82 patterns in 14
categories. Read [adaptation workflow](ui-patterns.md) before copying a pattern.

| Category | Patterns | Use and adaptation checks |
| --- | --- | --- |
| Navbars | 9 | Simple/colored/minimal, nested, segmented, search and double layouts. Replace local active indices with route-aware state; retain tooltips and mobile access. |
| Headers | 6 | Simple, menus, mega-menu, search, tabs and double layers. Wire Burger/mobile regions, real links and search; account for sticky offsets. |
| Footers | 4 | Centered, links, simple and social. Replace branding/URLs and use only when appropriate to the application shell. |
| Grids | 3 | Asymmetrical, leading-item and subgrid compositions. Replace preview placeholders with real semantic content and check narrow-window order. |
| User info and controls | 8 | UserButton, cards, icon details, menu, stacks and role/user tables. Connect actual identities/permissions and fallback avatars; role selection alone doesn't persist authorization. |
| Inputs | 14 | Async autocomplete, checkbox cards/images, floating/contained labels, currency, switches, gradient segments, tooltips, validation, password strength and language picker. Keep labels/form contracts and replace simulated data. |
| Buttons | 6 | Scheme toggle, copy, menu, progress, social and split button. Define real actions and status; progress demonstrations are not a task progress source. |
| Sliders | 6 | Hover/icon/white thumb, marks, labels and synchronized NumberInput. Preserve keyboard focus/labels even when decorative elements are hover-only. |
| Dropzones | 1 | Dropzone with open button. Implement rejection, upload/save and previews; test browser versus native drag/drop. |
| Application cards | 7 | Actions grid, badges, stats/features/progress, switches and tasks. Use explicit actionable controls and consistent surfaces. |
| Stats | 9 | Grid/group/ring/segments, controls and progress cards. Validate period, denominator, units, positive/negative meaning and loading/empty states. |
| Tables | 4 | Reviews/progress, sticky scroll, selection and search/sort. Preserve stable row identity, column semantics and filter/sort state. |
| Drag'n'Drop | 3 | List, handle list and table using dnd-kit. Copy sensors/keyboard support, stable IDs and reorder logic; persist accepted order deliberately. |
| Carousels | 2 | Cards carousel and carousel card. Supply genuine media/data, accessible navigation and correct Embla dependencies/styles. |

## Example routing

- Settings screen: [SwitchesCard](ui/switches-card.md),
  [ContainedInputs](ui/contained-inputs.md), [ActionToggle](ui/action-toggle.md), plus
  [forms](form.md). Choose one owner for draft values and implement save/reset feedback.
- Data workspace: [NavbarNested](ui/navbar-nested.md),
  [TableSort](ui/table-sort.md), [TableSelection](ui/table-selection.md) and
  [StatsGrid](ui/stats-grid.md). Reconcile selection when filtering and provide actual
  record actions; don't combine incompatible independent demo data models unchanged.
- Reorderable list: [DndListHandle](ui/dnd-list-handle.md) plus domain save behavior.
  Confirm keyboard reorder, cancellation, removal, optimistic failure/revert and
  stable keys, not just mouse dragging.

Use application shell/navigation primitives from [layout](components-layout.md) to
integrate patterns. A demo `<nav>` with a fixed height is not automatically a full
AppShell navbar. Keep one scrolling model, visible focus and reachable primary actions.
