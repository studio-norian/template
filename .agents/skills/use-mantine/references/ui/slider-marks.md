# Slider with marks

Group: Application UI · Category: sliders

[Live preview](https://ui.mantine.dev/component/slider-marks/) · [Pinned source](https://github.com/mantinedev/ui.mantine.dev/tree/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/SliderMarks)

Retrieved: 2026-11-13. Revision: `963b955c5cef4bcc6008d40a0431e46ef771c254`. MIT license: [LICENSE](LICENSE.txt).
Upstream example, not a tested application feature. Read [adaptation workflow](../ui-patterns.md)
before copying. Copy required helper files/styles as well as the main component.

## Integration inputs

- Imported packages: `@mantine/core`, `@tabler/icons-react`.
- Original source directory: `lib/SliderMarks/`.
- Source project dependency versions: [manifest](manifest.json). Match the target project, not blindly these versions.

## Preview metadata

```json
{
  "title": "Slider with marks",
  "category": "sliders",
  "canvas": {
    "center": true,
    "maxWidth": 420
  }
}
```

## SliderMarks.tsx

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/SliderMarks/SliderMarks.tsx) · SHA-256: `7bf30e5dc7cb39dce3c217ae972f40936ca7cd563d83c52577fb9cf37d5ff3fd`

```tsx
import { IconGripVertical, IconPoint } from '@tabler/icons-react';
import { RangeSlider } from '@mantine/core';
import classes from './SliderMarks.module.css';

const point = <IconPoint size={10} style={{ marginTop: 6 }} stroke={1.5} />;

export function SliderMarks() {
  return (
    <RangeSlider
      mt="xl"
      mb="xl"
      classNames={classes}
      defaultValue={[30, 60]}
      thumbChildren={<IconGripVertical size={20} stroke={1.5} />}
      thumbFromLabel="Start"
      thumbToLabel="End"
      marks={[
        { value: 0, label: '0' },
        { value: 12.5, label: point },
        { value: 25, label: '25' },
        { value: 37.5, label: point },
        { value: 50, label: '50' },
        { value: 62.5, label: point },
        { value: 75, label: '75' },
        { value: 87.5, label: point },
        { value: 100, label: '100' },
      ]}
    />
  );
}
```

## SliderMarks.module.css

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/SliderMarks/SliderMarks.module.css) · SHA-256: `0dff1464d7243b870d7eb726757391233cff9f1f57549b529fd2c66d0412b58e`

```css
.mark {
  display: flex;
}

.thumb {
  width: 16px;
  height: 28px;
  background-color: var(--mantine-color-white);
  color: var(--mantine-color-gray-5);
  border: 1px solid light-dark(var(--mantine-color-gray-3), var(--mantine-color-dark-2));
}
```

