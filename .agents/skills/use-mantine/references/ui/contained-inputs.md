# Inputs with label inside input

Group: Application UI · Category: inputs

[Live preview](https://ui.mantine.dev/component/contained-inputs/) · [Pinned source](https://github.com/mantinedev/ui.mantine.dev/tree/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/ContainedInputs)

Retrieved: 2026-11-13. Revision: `963b955c5cef4bcc6008d40a0431e46ef771c254`. MIT license: [LICENSE](LICENSE.txt).
Upstream example, not a tested application feature. Read [adaptation workflow](../ui-patterns.md)
before copying. Copy required helper files/styles as well as the main component.

## Integration inputs

- Imported packages: `@mantine/core`.
- Original source directory: `lib/ContainedInputs/`.
- Source project dependency versions: [manifest](manifest.json). Match the target project, not blindly these versions.

## Preview metadata

```json
{
  "title": "Inputs with label inside input",
  "category": "inputs",
  "canvas": {
    "center": true,
    "maxWidth": 420
  }
}
```

## ContainedInputs.tsx

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/ContainedInputs/ContainedInputs.tsx) · SHA-256: `a690e2241daa5d2e8e491b3e6e26d0293db202cafc49e142c1c72e916e84b341`

```tsx
import { Select, TextInput } from '@mantine/core';
import classes from './ContainedInput.module.css';

export function ContainedInputs() {
  return (
    <>
      <TextInput label="Shipping address" placeholder="15329 Huston 21st" classNames={classes} />

      <Select
        mt="md"
        comboboxProps={{ withinPortal: true }}
        data={['React', 'Angular', 'Svelte', 'Vue']}
        placeholder="Pick one"
        label="Your favorite library/framework"
        classNames={classes}
      />
    </>
  );
}
```

## ContainedInput.module.css

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/ContainedInputs/ContainedInput.module.css) · SHA-256: `b33141419d84a635400240bb0759a1b7ec36c4a462b35fd5bec10766f40b5a27`

```css
.root {
  position: relative;
}

.input {
  height: 54px;
  padding-top: 18px;
}

.label {
  position: absolute;
  pointer-events: none;
  font-size: var(--mantine-font-size-xs);
  padding-left: var(--mantine-spacing-sm);
  padding-top: calc(var(--mantine-spacing-sm) / 2);
  z-index: 1;
}
```

