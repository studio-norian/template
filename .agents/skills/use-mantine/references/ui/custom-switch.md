# Custom switch

Group: Application UI · Category: inputs

[Live preview](https://ui.mantine.dev/component/custom-switch/) · [Pinned source](https://github.com/mantinedev/ui.mantine.dev/tree/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/CustomSwitch)

Retrieved: 2026-11-13. Revision: `963b955c5cef4bcc6008d40a0431e46ef771c254`. MIT license: [LICENSE](LICENSE.txt).
Upstream example, not a tested application feature. Read [adaptation workflow](../ui-patterns.md)
before copying. Copy required helper files/styles as well as the main component.

## Integration inputs

- Imported packages: `@mantine/core`.
- Original source directory: `lib/CustomSwitch/`.
- Source project dependency versions: [manifest](manifest.json). Match the target project, not blindly these versions.

## Preview metadata

```json
{
  "title": "Custom switch",
  "category": "inputs",
  "changelog": "september-2022",
  "canvas": {
    "center": true
  }
}
```

## CustomSwitch.tsx

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/CustomSwitch/CustomSwitch.tsx) · SHA-256: `ac0c69cb828becee32140f153754218c7869a7cb2a90daa4682be06a444d375d`

```tsx
import { Group, Switch } from '@mantine/core';
import classes from './CustomSwitch.module.css';

export function CustomSwitch() {
  return (
    <Group justify="center" p="md">
      <Switch label="Custom Switch" classNames={classes} withThumbIndicator={false} />
    </Group>
  );
}
```

## CustomSwitch.module.css

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/CustomSwitch/CustomSwitch.module.css) · SHA-256: `98fa58cd60757cd59707e4a09e524f8adbbb21fdd858b2a918522264a725d5a3`

```css
.body {
  display: flex;
  align-items: center;
}

.track {
  width: 40px;
  height: 6px;
  overflow: visible;
}

.thumb {
  width: 20px;
  height: 20px;
  left: -2px;
  border: 1px solid light-dark(var(--mantine-color-gray-3), var(--mantine-color-dark-4));
  transition:
    background-color 100ms ease,
    left 100ms ease;

  input:checked + * > & {
    background-color: var(--mantine-color-blue-filled);
    left: calc(100% - 12px);
    border-color: light-dark(var(--mantine-color-white), var(--mantine-color-dark-7));
  }
}
```

