# Gradient segmented control

Group: Application UI · Category: inputs

[Live preview](https://ui.mantine.dev/component/gradient-segmented-control/) · [Pinned source](https://github.com/mantinedev/ui.mantine.dev/tree/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/GradientSegmentedControl)

Retrieved: 2026-11-13. Revision: `963b955c5cef4bcc6008d40a0431e46ef771c254`. MIT license: [LICENSE](LICENSE.txt).
Upstream example, not a tested application feature. Read [adaptation workflow](../ui-patterns.md)
before copying. Copy required helper files/styles as well as the main component.

## Integration inputs

- Imported packages: `@mantine/core`.
- Original source directory: `lib/GradientSegmentedControl/`.
- Source project dependency versions: [manifest](manifest.json). Match the target project, not blindly these versions.

## Preview metadata

```json
{
  "title": "Gradient segmented control",
  "category": "inputs",
  "changelog": "september-2022",
  "canvas": {
    "center": true,
    "maxWidth": 420
  }
}
```

## GradientSegmentedControl.tsx

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/GradientSegmentedControl/GradientSegmentedControl.tsx) · SHA-256: `c36a03185ee40168ad37abd6a93ef1c82885f84fcc4782ea77037483bf0c55aa`

```tsx
import { SegmentedControl } from '@mantine/core';
import classes from './GradientSegmentedControl.module.css';

export function GradientSegmentedControl() {
  return (
    <SegmentedControl
      radius="xl"
      size="md"
      data={['All', 'AI/ML', 'C++', 'Rust', 'TypeScript']}
      classNames={classes}
    />
  );
}
```

## GradientSegmentedControl.module.css

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/GradientSegmentedControl/GradientSegmentedControl.module.css) · SHA-256: `b3182885ee58928f09dc55c36ed5ef6580159bac873e6cd92bfbef3cfb981f0f`

```css
.root {
  background-color: light-dark(var(--mantine-color-white), var(--mantine-color-dark-6));
  box-shadow: var(--mantine-shadow-md);
  border: 1px solid light-dark(var(--mantine-color-gray-1), var(--mantine-color-dark-4));
}

.indicator {
  background-image: linear-gradient(
    to right,
    var(--mantine-color-pink-filled),
    var(--mantine-color-orange-filled)
  );
}

.control {
  &::before {
    display: none;
  }
}

.label {
  &,
  &:hover {
    &[data-active] {
      color: var(--mantine-color-white);
    }
  }
}
```

