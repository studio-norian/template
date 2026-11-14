# Styling and Geometry

Sources: [color](https://lucide.dev/guide/react/basics/color),
[sizing](https://lucide.dev/guide/react/basics/sizing),
[stroke](https://lucide.dev/guide/react/basics/stroke-width),
[global styles](https://lucide.dev/guide/react/advanced/global-styling),
[filled icons](https://lucide.dev/guide/react/advanced/filled-icons).

Lucide icons normally use a 24×24 viewBox, currentColor, no fill and a 2-unit stroke.
Confirm the current package's defaults when debugging a wrapper. `size` controls
rendered dimensions, while CSS width/height can override presentation. Use shared
tokens for compact controls, standard buttons and larger empty-state illustrations.

```tsx
import { Search } from 'lucide-react';

export function SearchGlyph() {
  return <Search size={18} strokeWidth={1.75} aria-hidden="true" />;
}
```

The parent supplies text color through currentColor. An explicit color prop is useful
for a deliberate override; avoid hard-coded light-theme colors that disappear in dark
mode. Keep icon size distinct from the control's interactive target size.

## Stroke and CSS

strokeWidth changes line weight; absoluteStrokeWidth compensates for size changes so
the intended visual stroke stays consistent. Compare actual output at the sizes used.
Do not apply arbitrary scale transforms to fix alignment while leaving layout bounds
unchanged. Use flex alignment and prevent unintended shrinking in tight rows.

Scope global `.lucide` styles carefully: shared CSS should not override per-icon state
or third-party layouts unexpectedly. Inspect computed width, height, stroke, opacity,
fill and color when an icon looks missing or distorted. Browser zoom and fractional
sizes can affect raster appearance even with correct SVG geometry.

Lucide is an outline library. Applying `fill="currentColor"` indiscriminately can
fill cutouts and change meaning; only use it when the actual paths support the intended
shape. Prefer documented filled-icon patterns or a deliberate custom icon.

## Direction and movement

Mirror directional meaning for RTL only where appropriate; a media play icon or brand
mark is not automatically mirrored. Animate an appropriate loading/status icon with
scoped CSS and reduced-motion handling. Stop endless animation when work ends and
provide textual status for important operations. Don't encode status in color alone.
