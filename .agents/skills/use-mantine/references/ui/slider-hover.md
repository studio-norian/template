# Slider with thumb visible on hover

Group: Application UI · Category: sliders

[Live preview](https://ui.mantine.dev/component/slider-hover/) · [Pinned source](https://github.com/mantinedev/ui.mantine.dev/tree/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/SliderHover)

Retrieved: 2026-11-13. Revision: `963b955c5cef4bcc6008d40a0431e46ef771c254`. MIT license: [LICENSE](LICENSE.txt).
Upstream example, not a tested application feature. Read [adaptation workflow](../ui-patterns.md)
before copying. Copy required helper files/styles as well as the main component.

## Integration inputs

- Imported packages: `@mantine/core`, `@mantine/hooks`.
- Original source directory: `lib/SliderHover/`.
- Source project dependency versions: [manifest](manifest.json). Match the target project, not blindly these versions.

## Preview metadata

```json
{
  "title": "Slider with thumb visible on hover",
  "category": "sliders",
  "canvas": {
    "center": true,
    "maxWidth": 420
  }
}
```

## SliderHover.tsx

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/SliderHover/SliderHover.tsx) · SHA-256: `1c1102b0b3e1b10e43cd6c6dad0b6b62aed09810b270d8e2d8208edd7580a4a0`

```tsx
import { Slider } from '@mantine/core';
import { useHover } from '@mantine/hooks';

export function SliderHover() {
  const { hovered, ref } = useHover();

  return (
    <Slider
      defaultValue={40}
      min={10}
      max={90}
      ref={ref}
      label={null}
      thumbLabel="Hover slider"
      styles={{
        thumb: {
          transition: 'opacity 150ms ease',
          opacity: hovered ? 1 : 0,
        },
      }}
    />
  );
}
```

