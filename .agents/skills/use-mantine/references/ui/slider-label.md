# Range slider with labels

Group: Application UI · Category: sliders

[Live preview](https://ui.mantine.dev/component/slider-label/) · [Pinned source](https://github.com/mantinedev/ui.mantine.dev/tree/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/SliderLabel)

Retrieved: 2026-11-13. Revision: `963b955c5cef4bcc6008d40a0431e46ef771c254`. MIT license: [LICENSE](LICENSE.txt).
Upstream example, not a tested application feature. Read [adaptation workflow](../ui-patterns.md)
before copying. Copy required helper files/styles as well as the main component.

## Integration inputs

- Imported packages: `@mantine/core`.
- Original source directory: `lib/SliderLabel/`.
- Source project dependency versions: [manifest](manifest.json). Match the target project, not blindly these versions.

## Preview metadata

```json
{
  "title": "Range slider with labels",
  "category": "sliders",
  "canvas": {
    "center": true,
    "maxWidth": 420
  }
}
```

## SliderLabel.tsx

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/SliderLabel/SliderLabel.tsx) · SHA-256: `a2e203b10d4fc01d1c57e1e20f757a8b1a39c3e3a2af1d7b48ed9e7ddd494722`

```tsx
import { RangeSlider } from '@mantine/core';
import classes from './SliderLabel.module.css';

export function SliderLabel() {
  return (
    <RangeSlider
      labelAlwaysOn
      defaultValue={[20, 60]}
      classNames={classes}
      thumbFromLabel="Start value"
      thumbToLabel="End value"
    />
  );
}
```

## SliderLabel.module.css

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/SliderLabel/SliderLabel.module.css) · SHA-256: `45b0c5da8b3f7c74bea707ce2afea3b5c136260be678f28fea45be36479700a7`

```css
.label {
  top: 0;
  height: 28px;
  line-height: 28px;
  width: 34px;
  padding: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  font-weight: 700;
  background-color: transparent;
}

.thumb {
  background-color: var(--mantine-color-blue-6);
  height: 28px;
  width: 34px;
  border: none;
}
```

