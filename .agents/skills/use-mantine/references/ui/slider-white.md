# Slider with white thumb

Group: Application UI · Category: sliders

[Live preview](https://ui.mantine.dev/component/slider-white/) · [Pinned source](https://github.com/mantinedev/ui.mantine.dev/tree/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/SliderWhite)

Retrieved: 2026-11-13. Revision: `963b955c5cef4bcc6008d40a0431e46ef771c254`. MIT license: [LICENSE](LICENSE.txt).
Upstream example, not a tested application feature. Read [adaptation workflow](../ui-patterns.md)
before copying. Copy required helper files/styles as well as the main component.

## Integration inputs

- Imported packages: `@mantine/core`, `@tabler/icons-react`.
- Original source directory: `lib/SliderWhite/`.
- Source project dependency versions: [manifest](manifest.json). Match the target project, not blindly these versions.

## Preview metadata

```json
{
  "title": "Slider with white thumb",
  "category": "sliders",
  "canvas": {
    "center": true,
    "maxWidth": 420
  }
}
```

## SliderWhite.tsx

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/SliderWhite/SliderWhite.tsx) · SHA-256: `6f4f832a459785091dded4861442d39022cd2ba5092ae23a686f60086d5d9fef`

```tsx
import { IconGripHorizontal } from '@tabler/icons-react';
import { Slider } from '@mantine/core';
import classes from './SliderWhite.module.css';

export function SliderWhite() {
  return (
    <Slider
      classNames={classes}
      thumbChildren={<IconGripHorizontal size={20} stroke={1.5} />}
      defaultValue={40}
      label={null}
      thumbLabel="Slider"
    />
  );
}
```

## SliderWhite.module.css

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/SliderWhite/SliderWhite.module.css) · SHA-256: `511aff0873955eb0ec0d31c9d727c170e1f5396d187adb9ddcf1741c0e0953dd`

```css
.thumb {
  border: 1px solid light-dark(var(--mantine-color-gray-3), var(--mantine-color-dark-2));
  width: 28px;
  height: 22px;
  color: var(--mantine-color-gray-5);
  background-color: var(--mantine-color-white);
  border-radius: var(--mantine-radius-sm);
}
```

