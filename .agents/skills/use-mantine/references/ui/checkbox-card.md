# Card with checkbox

Group: Application UI · Category: inputs

[Live preview](https://ui.mantine.dev/component/checkbox-card/) · [Pinned source](https://github.com/mantinedev/ui.mantine.dev/tree/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/CheckboxCard)

Retrieved: 2026-11-13. Revision: `963b955c5cef4bcc6008d40a0431e46ef771c254`. MIT license: [LICENSE](LICENSE.txt).
Upstream example, not a tested application feature. Read [adaptation workflow](../ui-patterns.md)
before copying. Copy required helper files/styles as well as the main component.

## Integration inputs

- Imported packages: `@mantine/core`, `react`.
- Original source directory: `lib/CheckboxCard/`.
- Source project dependency versions: [manifest](manifest.json). Match the target project, not blindly these versions.

## Preview metadata

```json
{
  "title": "Card with checkbox",
  "category": "inputs",
  "canvas": {
    "center": true,
    "maxWidth": 400
  }
}
```

## CheckboxCard.tsx

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/CheckboxCard/CheckboxCard.tsx) · SHA-256: `09c4e9a1bf54591705e096d5b7f4e7024b102f1d74ee427d4d6bd8b2f0b10131`

```tsx
import { useState } from 'react';
import { Checkbox, Text, UnstyledButton } from '@mantine/core';
import classes from './CheckboxCard.module.css';

export function CheckboxCard() {
  const [value, onChange] = useState(true);

  return (
    <UnstyledButton component="label" className={classes.button}>
      <Checkbox
        checked={value}
        onChange={(event) => onChange(event.currentTarget.checked)}
        size="md"
        mr="xl"
        styles={{ input: { cursor: 'pointer' } }}
      />

      <div>
        <Text fw={500} mb={7} lh={1}>
          @mantine/core
        </Text>
        <Text fz="sm" c="dimmed">
          Core components library: inputs, buttons, overlays, etc.
        </Text>
      </div>
    </UnstyledButton>
  );
}
```

## CheckboxCard.module.css

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/CheckboxCard/CheckboxCard.module.css) · SHA-256: `f5967e45bc34f5060d22bff824ed4f85da8cea99ce3a1a91cc7d64ecb4861845`

```css
.button {
  display: flex;
  width: 100%;
  border: 1px solid light-dark(var(--mantine-color-gray-3), var(--mantine-color-dark-8));
  border-radius: var(--mantine-radius-md);
  padding: var(--mantine-spacing-lg);
  background-color: light-dark(var(--mantine-color-white), var(--mantine-color-dark-8));

  @mixin hover {
    background-color: light-dark(var(--mantine-color-gray-0), var(--mantine-color-dark-9));
  }
}
```

