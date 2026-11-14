# Input with custom validation styles

Group: Application UI · Category: inputs

[Live preview](https://ui.mantine.dev/component/input-validation/) · [Pinned source](https://github.com/mantinedev/ui.mantine.dev/tree/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/InputValidation)

Retrieved: 2026-11-13. Revision: `963b955c5cef4bcc6008d40a0431e46ef771c254`. MIT license: [LICENSE](LICENSE.txt).
Upstream example, not a tested application feature. Read [adaptation workflow](../ui-patterns.md)
before copying. Copy required helper files/styles as well as the main component.

## Integration inputs

- Imported packages: `@mantine/core`, `@tabler/icons-react`.
- Original source directory: `lib/InputValidation/`.
- Source project dependency versions: [manifest](manifest.json). Match the target project, not blindly these versions.

## Preview metadata

```json
{
  "title": "Input with custom validation styles",
  "category": "inputs",
  "canvas": {
    "center": true,
    "maxWidth": 420
  }
}
```

## InputValidation.tsx

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/InputValidation/InputValidation.tsx) · SHA-256: `653971f26bc95758a2823d3ce12a56a27a039d65e92813a174d194755523bcd2`

```tsx
import { IconAlertTriangle } from '@tabler/icons-react';
import { TextInput } from '@mantine/core';
import classes from './InputValidation.module.css';

export function InputValidation() {
  return (
    <TextInput
      label="Custom validation styles"
      error="Invalid email"
      defaultValue="hello!gmail.com"
      classNames={{ input: classes.invalid }}
      rightSection={<IconAlertTriangle stroke={1.5} size={18} className={classes.icon} />}
    />
  );
}
```

## InputValidation.module.css

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/InputValidation/InputValidation.module.css) · SHA-256: `a6faa9fcb51a14000ecabb6ac62e08c3c22d19c660f8ec86a09f40a8b0eba7c7`

```css
.invalid {
  background-color: var(--mantine-color-red-light);
}

.icon {
  color: light-dark(var(--mantine-color-red-6), var(--mantine-color-red-7));
}
```

