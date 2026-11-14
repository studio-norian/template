# Accessible Icons and Controls

Sources: [React accessibility](https://lucide.dev/guide/react/advanced/accessibility),
[in-depth guide](https://lucide.dev/how-to/accessibility).

## Decide the semantic owner

| Role | Implementation |
| --- | --- |
| Decoration next to text | Hide SVG from assistive technology; the visible text names the content. |
| Icon inside a button/link | Name the interactive parent, normally keep SVG hidden. |
| Meaningful standalone image | Expose SVG intentionally, with an accessible name and appropriate image semantics. |
| State indicator | Pair the graphic with text/semantic state; don't rely on color alone. |

Current v1 documentation says icons are aria-hidden by default, and aria-label or a
title child removes that default hiding. Check older installed behavior before relying
on this automation. Explicitly hidden decorative icons make intent clear across
versions. Never put the essential label on an icon that remains aria-hidden.

```tsx
import { Trash2 } from 'lucide-react';

export function DeleteButton({ label, onDelete }: {
  label: string; onDelete: () => void;
}) {
  return <button type="button" aria-label={label} onClick={onDelete}>
    <Trash2 size={18} aria-hidden="true" />
  </button>;
}
```

The caller supplies translated action copy and the real behavior. The SVG's technical
name (“trash 2”) is not an accessible action name. A tooltip can help sighted users
but does not replace the button's name. Preserve native keyboard and focus behavior;
adding onClick to an SVG does not make it a complete button.

For standalone SVGs, prefer aria-label or stable title/aria-labelledby relationships.
If generating title IDs for multiple instances, ensure uniqueness and deterministic
hydration; use React useId where custom markup requires it. Inspect the rendered
accessibility tree rather than assuming the title attribute alone meets the need.

For toggles use aria-pressed (or the appropriate selected/expanded semantic) on the
control. For busy actions reflect loading/disabled behavior and announce outcomes
where useful. Keep target area, visible focus and contrast adequate independent of
the glyph's small dimensions. Test both pointer and keyboard interaction.
