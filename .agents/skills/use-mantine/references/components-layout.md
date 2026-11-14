# Layout and Navigation Components

Every component below has a complete local page in [catalog](catalog.md#core),
including props, compound parts and Styles API where upstream supplies them.
Read the exact page before selecting version-sensitive props.

## Layout selection

| Components | Use and integration decisions |
| --- | --- |
| AppShell, Burger | Header/navbar/aside/footer shell with explicit dimensions, offsets and mobile/desktop collapsed state. Name Burger and connect it to the controlled region. |
| Container, Box, Center | Bounded width, generic styled root or simple alignment; choose semantic component roots when needed. |
| Stack, Group, Flex | Vertical stack, horizontal group or explicit flex direction/wrap/alignment. Group's sizing behavior is not a universal responsive grid. |
| Grid, SimpleGrid | Unequal column spans versus equal columns. v9 Grid uses gap/rowGap/columnGap, not gutter/negative margins. |
| AspectRatio, Space, Divider | Stable media ratios, deliberate spacing and visual separation. Don't replace meaningful section headings with dividers alone. |
| Paper, Card | Surface versus structured surface with sections. Check Card.Section placement/negative spacing before wrapping arbitrarily. |
| ScrollArea, Scroller, OverflowList | Scroll viewport, horizontal navigation/drag container, or collapse overflow items into a summary. Keep hidden actions reachable. |
| Splitter, FloatingWindow | Resizable panes or draggable UI area. Set min/max/collapse constraints, accessible handles and reachable positions after resize. Neither creates native OS windows. |
| Affix | Fixed portal content such as back-to-top; avoid obscuring primary actions/safe areas. |

Primary setup sources: [AppShell](upstream/core-app-shell.md), [Grid](upstream/core-grid.md),
[ScrollArea](upstream/core-scroll-area.md), [Splitter](upstream/core-splitter.md),
[FloatingWindow](upstream/core-floating-window.md).

## Navigation and disclosure

| Components | Contract |
| --- | --- |
| Anchor, Breadcrumbs, NavLink | Real destinations, current-page context and hierarchical navigation. NavLink active styling is not automatic routing. |
| Tabs | Controlled/default active value, Tab/Panel association, orientation and keyboard behavior. Decide whether inactive panels retain state or unmount. |
| Accordion | Single versus multiple expanded items, unique values and heading semantics. Don't nest interactive controls inside an accordion trigger. |
| Stepper | Active step and completion UI; app logic owns validation and permission to advance/backtrack. |
| Pagination | One-based page selection and total page count; data fetching/filter reset belongs to the app. |
| TableOfContents | Heading discovery/scroll tracking; choose correct scroll host and refresh when content changes. |
| Tree | Hierarchical rendering, expansion/selection/check state and node IDs; use its controller API rather than inventing DOM traversal. |
| Menubar, Menu | Desktop-style top-level menu navigation versus a compact list of secondary actions. Preserve arrow/focus behavior and native action semantics. |
| Toolbar, Toggle, SegmentedControl | Roving control group, pressed-state button or exclusive segmented choice; choose the pattern matching actual state. |
| FloatingIndicator | Visual indicator positioned against refs; it supplies no selection semantics on its own. |

Sources: [Tabs](upstream/core-tabs.md), [Tree](upstream/core-tree.md),
[Menubar](upstream/core-menubar.md), [Toolbar](upstream/core-toolbar.md),
[Stepper](upstream/core-stepper.md), [Pagination](upstream/core-pagination.md).

Keep route state, selected tab and selected record distinct. When changing filters,
clamp/reset pagination and reconcile selection by stable IDs. Persist pane sizes only
if required and restore them within current viewport constraints. Test navigation
with keyboard and reduced window sizes, including portal menus within fixed headers.
