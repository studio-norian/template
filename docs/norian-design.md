# Norian Design System

## Product contract

Start with a task, content and constraints. Use the least complex navigation that keeps frequent tasks discoverable. Choose one primary action per decision context. Rank headings by document structure, provide visible labels, preserve context on return and expose failures beside their recovery action. Use domain language and real or clearly identified sample content.

A product owns config/design.json, config/brand.json, styles/brand.ts for Mantine overrides, styles/brand.css for product-specific custom properties, its imagery, routes, local components and design decisions. Shared tokens, theme and pattern guidance evolve through template updates. Implementations in components/shared belong to the product after generation or migration. Mantine provides widgets and runtime semantics. CSS Modules own presentation. Lucide provides icons. Motion communicates a change in state or spatial relationship and respects reduced motion.

## Composition

Choose a bounded reading column for prose or preferences, an adaptive list and detail for collections, or a fluid workspace for data. Group by proximity first. Introduce a card only for a distinct object or action boundary. Use elevation for overlapping layers. Avoid repeated boxed sections, invented statistics, ornament in place of hierarchy, duplicate calls to action, decorative gradients and clipped essential text. Use intrinsic heights and content-driven wrapping. Keep actions near their consequence.

## Foundations

Read styles/tokens.css from primitives through semantic roles to component variables. Extend the existing scale deliberately. Use the title, section, component, body, auxiliary and label roles. Reserve display for a single short statement. Body copy should fit a comfortable reading measure. Use tabular numbers in comparisons. Use whitespace between groups greater than spacing inside each group. Brand colors identify meaningful actions. Pair status color with words or icons.

## Acceptance

Target WCAG 2.2 AA. Measure normal text at 4.5 to 1 and large text and meaningful UI boundaries at 3 to 1 where applicable. Test 320 CSS pixels, text enlargement, long translations, both themes, keyboard access, visible unobscured focus, names, announcements and reduced motion. Prefer 44 CSS pixel targets on touch screens. Check smaller targets against the size and spacing exceptions. Record manual gaps. Do not infer compliance from axe.

Review empty, loading, partial, error, success, long content, focus, hover, pressed, disabled and selected states when applicable. Compare the outcome with the selected proposal. Block task loss, inaccessible actions, missing recovery, clipped essentials, uncontrolled overflow, unauthorized style values and missing tokens regardless of visual score.
