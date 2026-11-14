# Forgot password on input label

Group: Application UI · Category: inputs

[Live preview](https://ui.mantine.dev/component/forgot-password-input/) · [Pinned source](https://github.com/mantinedev/ui.mantine.dev/tree/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/ForgotPasswordInput)

Retrieved: 2026-11-13. Revision: `963b955c5cef4bcc6008d40a0431e46ef771c254`. MIT license: [LICENSE](LICENSE.txt).
Upstream example, not a tested application feature. Read [adaptation workflow](../ui-patterns.md)
before copying. Copy required helper files/styles as well as the main component.

## Integration inputs

- Imported packages: `@mantine/core`.
- Original source directory: `lib/ForgotPasswordInput/`.
- Source project dependency versions: [manifest](manifest.json). Match the target project, not blindly these versions.

## Preview metadata

```json
{
  "title": "Forgot password on input label",
  "category": "inputs",
  "canvas": {
    "center": true,
    "maxWidth": 420
  }
}
```

## ForgotPasswordInput.tsx

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/ForgotPasswordInput/ForgotPasswordInput.tsx) · SHA-256: `99960eee1e10d97534f589f88ebd2b127cc39561119587e5fb73907619f12e29`

```tsx
import { Anchor, Group, PasswordInput, Text } from '@mantine/core';

export function ForgotPasswordInput() {
  return (
    <>
      <Group justify="space-between" mb={5}>
        <Text component="label" htmlFor="your-password" size="sm" fw={500}>
          Your password
        </Text>

        <Anchor href="#" onClick={(event) => event.preventDefault()} pt={2} fw={500} fz="xs">
          Forgot your password?
        </Anchor>
      </Group>
      <PasswordInput placeholder="Your password" id="your-password" />
    </>
  );
}
```

