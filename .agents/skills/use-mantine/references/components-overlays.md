# Overlays, Focus and Interaction

Sources: [Modal](upstream/core-modal.md), [Drawer](upstream/core-drawer.md),
[Dialog](upstream/core-dialog.md), [Popover](upstream/core-popover.md),
[Tooltip](upstream/core-tooltip.md), [HoverCard](upstream/core-hover-card.md),
[Menu](upstream/core-menu.md), [Portal](upstream/core-portal.md),
[FocusTrap](upstream/core-focus-trap.md), [Transition](upstream/core-transition.md),
[Collapse](upstream/core-collapse.md), [Tour](upstream/core-tour.md).

## Pick the interaction, not just its shape

| Component | Intent |
| --- | --- |
| Modal | Blocking dialog with title, focus trap/return and dismissal lifecycle. |
| Drawer | Dialog-like off-canvas surface; use the same focus and labeling discipline. |
| Dialog | Lightweight fixed overlay; not a drop-in accessible modal replacement. |
| Popover | Content anchored to a ref-capable target; choose focus/dismiss behavior explicitly. |
| Tooltip | Brief noninteractive explanation; not a place for required actions or the sole label. |
| HoverCard | Supplemental hover/focus content; essential information must also be accessible without hover. |
| Menu | Secondary commands with menu keyboard semantics, not an arbitrary interactive form. |
| Tour | Step-based guidance around existing targets; handle unavailable targets and restore focus. |

## Implementation sequence

1. Own opened state explicitly (useDisclosure is sufficient for many cases).
2. Supply title/accessible name and a sensible initial focus target.
3. Keep the trigger ref-capable and forward events/ref through custom components.
4. Preserve focus trap/return, Escape and outside-click behavior unless the requested
   workflow requires an intentional alternative. Always provide a reachable close path.
5. Ensure long content scrolls while actions remain reachable in short windows.
6. Test open/close, keyboard navigation, submit failures and focus after target removal.

Modal/Drawer include composition and stack features in their pages; use those APIs
when coordinating multiple overlays instead of competing independent traps. Avoid
opening multiple roots whose scroll locks and focus return fight each other.

## Portals and layering

Portal renders outside normal DOM ancestry while preserving React context. CSS
ancestor selectors, clipping, stacking contexts and click-outside detection still
follow DOM placement. Nested Select/Popover/Menu within overlays may need the
documented portal configuration. Diagnose the actual outside-click/stacking problem
before globally disabling portals or raising every z-index.

Portal content can be absent during prerender. Do not use it to hold initial semantic
content that must exist in the static HTML. Tests should query document-level content
when it is portaled rather than only a local wrapper.

## Transitions and focus primitives

Transition provides render-prop styles: apply them to the actual animated node and
forward the necessary ref. Collapse uses `expanded` in v9, not `in`; keep the label
and aria-expanded/control relationship on its trigger. Spoiler uses defaultExpanded.
FocusTrap/useFocusTrap need a focusable target or their documented initial placeholder;
use focus return alongside trapping for custom dialogs. Prefer an existing accessible
overlay over implementing these details manually.

Honor reduced motion, preserve focus visibility and avoid unmounting content before
an exit transition or async action has completed according to the chosen lifecycle.
