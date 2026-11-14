# Accessibility as an Interaction Contract

Sources: component accessibility sections in [catalog](catalog.md), especially
[Modal](upstream/core-modal.md), [Tabs](upstream/core-tabs.md),
[Combobox](upstream/core-combobox.md), [Tooltip](upstream/core-tooltip.md),
[Table](upstream/core-table.md), [Toolbar](upstream/core-toolbar.md),
[Lightbox](upstream/x-lightbox.md), and [chart setup](upstream/charts-getting-started.md).
The following is implementation guidance; Mantine's default behavior still depends
on correct composition, labels and preserved event/ref props.

## Semantics and naming

Use buttons for actions and links for destinations. Provide meaningful visible names
or aria-label/aria-labelledby for icon-only controls. Keep the accessible name aligned
with the visible action text. Don't rely on placeholder, tooltip, icon or color alone.
Avoid nested interactive roots (a card link containing a button, a button in a menu
trigger button). Keep title hierarchy and landmarks coherent when joining gallery sections.

Preserve built-in ARIA rather than adding conflicting roles or overriding generated
IDs. For custom composites, explicitly implement the semantics you are taking ownership
of. An element with onClick is not automatically a keyboard-accessible button.

## Focus and keyboard

| Interaction | What to verify |
| --- | --- |
| Button/link | Tab reachability, visible focus, expected Enter/Space behavior for its native role. |
| Checkbox/radio/switch | Correct label/value relationship, Space activation and appropriate group navigation. |
| Select/Combobox | Open/search, arrows, selected/highlighted distinction, Enter selection, Escape dismissal and Tab continuation. |
| Tabs/Toolbar/Menubar | Documented roving tab stop, arrows/orientation, selected/pressed state and disabled items. |
| Accordion | Trigger heading, expanded/control association, activation and content access. |
| Dialog/drawer | Accessible title, initial focus, trapped Tab order, Escape/close route and return to trigger. |
| Tree | Expansion/selection/checking distinctions and documented arrow navigation. |
| Slider/Splitter | Labeled handles, values/min/max, keyboard steps and non-pointer operation. |
| Drag/drop | Keyboard or equivalent reorder/edit action, stable focus after movement and cancellation. |

Check the widget's own documented keyboard model; don't impose a generic arrow handler
on every component. Scope shortcuts so typing in inputs/contenteditable remains usable.
After deletion, focus a logical remaining control; don't return focus to a removed node.
Avoid positive tabindex and arbitrary autofocus that bypasses content context.

## Forms and errors

Use actual labels and preserve description/error associations supplied by getInputProps
or custom adapters. Match required indicators to actual validation. Make errors
understandable without color and retain submitted input after expected failure.
For multi-field submission errors, provide useful summary/focus routing as warranted;
don't move focus on every invalid keystroke. A live region should announce meaningful
state changes once, not every character or progress tick.

Don't assume LoadingOverlay prevents keyboard interaction. Disable relevant controls
or use a deliberately managed blocking interaction. Decide whether readOnly is more
appropriate than disabled when users still need to focus/copy a value.

## Visual and responsive access

Check text/control contrast against actual rendered surfaces in both schemes. Theme
autoContrast covers specified components/variants only. Preserve browser zoom and user
font scaling, allow text wrapping and ensure controls remain visible in short/narrow
windows. Never disable zoom merely to suppress mobile input zoom. Use text/symbols
in addition to color for errors, status, chart series and positive/negative changes.

Respect prefers-reduced-motion for movement, auto-advancing content and continuous
animations. Users need time to read messages; auto-dismiss toasts should not be the
only location of an important failure/action. If essential content appears on hover,
also make it reachable through an appropriate focus/click interaction.

## Media and data

Use alt text conveying the image's role, or empty alt for genuinely decorative images.
Background images do not expose alt text: put essential information in normal content.
Tables need meaningful headings and relationships; layout tables are not a substitute
for semantic page structure. Charts should have a readable summary or data alternative
when their information matters, plus documented keyboard interaction.

## Verification evidence

Exercise keyboard traversal and focus transitions in a real browser/WebView, and
inspect accessible roles/names for the changed surface. Use existing automated tools
if configured, but don't equate a passing scanner with complete accessibility. DOM
emulation cannot prove real layout, visual contrast or native WebView behavior. Record
what was checked, with concrete remaining gaps instead of claiming blanket compliance.
