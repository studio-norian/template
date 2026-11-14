# Runtime Names and Bundle Strategy

Source: [DynamicIcon](https://lucide.dev/guide/react/advanced/dynamic-icon-component).

Prefer static named imports for known icons. For a finite product vocabulary, use a
typed registry with a fallback. Validate external strings before lookup instead of
casting them to keyof a registry or indexing the entire lucide-react namespace.

```tsx
import { File, Folder, CircleHelp } from 'lucide-react';

const icons = { file: File, folder: Folder };

export function ResourceGlyph({ name }: { name: string }) {
  const Icon = name === 'file' || name === 'folder' ? icons[name] : CircleHelp;
  return <Icon size={18} aria-hidden="true" />;
}
```

The fallback avoids a broken render; the surrounding UI still supplies meaning.
Use semantic app identifiers when persisted choices must survive library renames.

## Open-ended catalog use

`import { DynamicIcon } from 'lucide-react/dynamic'` supports names such as `camera`
for CMS/user-selected icon catalogs. Names are catalog strings, not necessarily React
export names. Confirm supported exports/name types in the installed package and
validate input against an allowed inventory.

The official docs warn that all icons participate in the build, separate modules
can increase network requests, and lazy loading can flash. It is not a free bundle
optimization. Provide a stable-size fallback and handle failed chunks/unknown names.
For initial prerendered content, prefer a static icon or an explicitly stable loading
state rather than assuming an asynchronous icon is immediately available.

Do not use computed arbitrary module paths without checking the bundler's supported
import mechanism. If using dynamicIconImports or React.lazy from older examples,
verify their exports and current documented usage; avoid recreating lazy components
on each render. Measure build output and chunk requests before claiming savings.
