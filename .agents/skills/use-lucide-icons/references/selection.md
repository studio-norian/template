# Selection, Imports and Types

Sources: [React getting started](https://lucide.dev/guide/react/getting-started),
[TypeScript](https://lucide.dev/guide/react/advanced/typescript),
[aliased names](https://lucide.dev/guide/react/advanced/aliased-names),
[icon catalog](https://lucide.dev/icons/).

Search the official catalog by action or object, inspect the SVG silhouette, and
verify its PascalCase React export in the installed package. Catalog availability
does not prove the installed release includes that icon. Named imports enable tree
shaking; avoid importing all icons into an object for a fixed navigation menu.

```tsx
import { Save, Settings, type LucideIcon } from 'lucide-react';

const navigation: { id: string; icon: LucideIcon }[] = [
  { id: 'save', icon: Save },
  { id: 'settings', icon: Settings },
];
```

This is a data/type example, not functioning navigation. Store component references,
then render a capitalized local binding. Don't confuse a React element with a
component type. LucideProps describes supported icon props; use the installed
declaration for wrapper signatures and ref support rather than a guessed SVG type.

## Naming and design policy

Use one visual metaphor consistently for one action. Prefer current canonical names
for new code and retain aliases only when deliberate compatibility is useful. Renamed
icons may have aliases; removed icons may not. Never persist the component function
or rendered JSX; persist a bounded semantic identifier and resolve it locally.

Do not use an icon as the only explanation of a destructive or unfamiliar action.
Pair ambiguous icons with text/tooltips as appropriate, while preserving an actual
accessible name. Use different iconography only if state/action meaning changes;
changing an icon's appearance must not silently change the action.

## Wrappers

Introduce a small wrapper only when it enforces real shared defaults or semantics.
Keep size/color/className/ARIA and needed event/ref props available. Avoid a giant
generic wrapper that imports the full catalog. Don't overwrite a caller's accessible
name with a default derived from the icon's technical name.
