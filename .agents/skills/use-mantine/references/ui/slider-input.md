# NumberInput with slider

Group: Application UI · Category: sliders

[Live preview](https://ui.mantine.dev/component/slider-input/) · [Pinned source](https://github.com/mantinedev/ui.mantine.dev/tree/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/SliderInput)

Retrieved: 2026-11-13. Revision: `963b955c5cef4bcc6008d40a0431e46ef771c254`. MIT license: [LICENSE](LICENSE.txt).
Upstream example, not a tested application feature. Read [adaptation workflow](../ui-patterns.md)
before copying. Copy required helper files/styles as well as the main component.

## Integration inputs

- Imported packages: `@mantine/core`, `react`.
- Original source directory: `lib/SliderInput/`.
- Source project dependency versions: [manifest](manifest.json). Match the target project, not blindly these versions.

## Preview metadata

```json
{
  "title": "NumberInput with slider",
  "category": "sliders",
  "canvas": {
    "center": true,
    "maxWidth": 420
  }
}
```

## SliderInput.tsx

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/SliderInput/SliderInput.tsx) · SHA-256: `7246976354177cf4966d00b7aef9b353cf1fc5d6eb7aba2e08cfaa2033a20cd8`

```tsx
import { useState } from 'react';
import { NumberInput, Slider } from '@mantine/core';
import classes from './SliderInput.module.css';

export function SliderInput() {
  const [value, setValue] = useState<number | string>(2200);
  return (
    <div className={classes.wrapper}>
      <NumberInput
        value={value}
        onChange={setValue}
        label="Your daily kcal consumption"
        placeholder="2200 is an average value"
        step={50}
        min={0}
        max={8000}
        hideControls
        classNames={{ input: classes.input, label: classes.label }}
      />
      <Slider
        max={8000}
        step={50}
        min={0}
        label={null}
        value={typeof value === 'string' ? 0 : value}
        onChange={setValue}
        size={2}
        className={classes.slider}
        classNames={classes}
        thumbLabel="Daily Kcal"
      />
    </div>
  );
}
```

## SliderInput.module.css

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/SliderInput/SliderInput.module.css) · SHA-256: `3882570d4ab80289faaa87abd3f61f61c83a0d1a7225ea293de4abc37aab460b`

```css
.wrapper {
  position: relative;
}

.input {
  height: auto;
  padding-top: 22px;
  padding-bottom: 3px;
  border-bottom-right-radius: 0;
  border-bottom-left-radius: 0;
}

.label {
  position: absolute;
  pointer-events: none;
  padding-left: var(--mantine-spacing-sm);
  padding-top: calc(var(--mantine-spacing-sm) / 2);
  z-index: 1;
}

.slider {
  position: absolute;
  width: 100%;
  bottom: -1px;
}

.thumb {
  width: 16px;
  height: 16px;
}

.track {
  &::before {
    background-color: (var(--mantine-color-gray-4), var(--mantine-color-dark-3));
  }
}

.bar {
  border-radius: 0;
}
```

