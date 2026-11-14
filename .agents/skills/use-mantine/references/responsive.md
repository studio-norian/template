# Responsive Layout, RTL and Styling Performance

Sources: [responsive](upstream/styles-responsive.md), [RTL](upstream/styles-rtl.md),
[performance](upstream/styles-styles-performance.md), [units](upstream/styles-rem.md).

Default breakpoints are xs 36em, sm 48em, md 62em, lg 75em, xl 88em. Theme breakpoints
and PostCSS breakpoint variables are configured separately; keep them synchronized.
CSS custom properties cannot be substituted directly into media-query conditions.
Use build-time variables or explicit values for those conditions.

Responsive props use base plus breakpoint overrides, e.g. cols={{ base: 1, sm: 2 }}
on SimpleGrid. Style props also accept responsive values where documented. hiddenFrom/
visibleFrom and CSS queries are preferable to client measurements for first-render
layout. `useMediaQuery` is appropriate for behavioral decisions, with an intentional
SSR initial value; it is not required just to arrange columns.

Use container-query support only on components documenting it. Exact query keys and
props differ from theme media breakpoints (Carousel requires explicit px/em keys in
container mode). Verify actual WebView support, and avoid putting a size-containment
constraint on an ancestor whose own size depends on that content.

## Desktop application layout

- Decide which region owns scrolling: document, AppShell.Main, panel or ScrollArea.
- Give flex/grid children min-width/min-height constraints so long content can shrink.
- Use bounded heights for charts, virtualized widgets and scroll viewports; 100% height
  needs a chain of ancestors with definite sizing.
- Handle minimum window width, zoom, long translated labels and large font settings.
- Keep modal actions reachable in short windows and drawers usable with virtual keyboards.

## RTL

Use the documented DirectionProvider/useDirection setup and document direction for
bidirectional interfaces. Prefer logical CSS properties (margin-inline, padding-inline,
inset-inline-start) to physical left/right. Test icons, keyboard traversal, slider/tree
direction, portal content and horizontal scroll; text alignment alone is not RTL support.

## Performance

Prefer CSS classes for repeated rows and static responsive patterns. Responsive style
props can generate style tags; the provider's `deduplicateInlineStyles` option uses
React 19 style deduplication when supported. Don't assume it eliminates all layout
cost or makes huge lists virtualized. Measure rerenders/DOM size and use component-
specific limits/virtualization where documented. Respect reduced motion and avoid
continuous Marquee/rolling animation when it impairs reading.
