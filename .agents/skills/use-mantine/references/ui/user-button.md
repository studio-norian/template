# User button

Group: Application UI · Category: users

[Live preview](https://ui.mantine.dev/component/user-button/) · [Pinned source](https://github.com/mantinedev/ui.mantine.dev/tree/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/UserButton)

Retrieved: 2026-11-13. Revision: `963b955c5cef4bcc6008d40a0431e46ef771c254`. MIT license: [LICENSE](LICENSE.txt).
Upstream example, not a tested application feature. Read [adaptation workflow](../ui-patterns.md)
before copying. Copy required helper files/styles as well as the main component.

## Integration inputs

- Imported packages: `@mantine/core`, `@tabler/icons-react`.
- Original source directory: `lib/UserButton/`.
- Source project dependency versions: [manifest](manifest.json). Match the target project, not blindly these versions.

## Preview metadata

```json
{
  "title": "User button",
  "category": "users",
  "canvas": {
    "center": true,
    "maxWidth": 320
  }
}
```

## External URLs in source

These URLs remain upstream references, not downloaded assets. Replace demo imagery/links
with project-owned content; verify offline availability when required.

- https://raw.githubusercontent.com/mantinedev/mantine/master/.demo/avatars/avatar-8.png

## UserButton.tsx

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/UserButton/UserButton.tsx) · SHA-256: `7317c3b56409b856ffc89333ffdbdf6bea025ded8a169c1ba2926385bcf6a777`

```tsx
import { IconChevronRight } from '@tabler/icons-react';
import { Avatar, Group, Text, UnstyledButton } from '@mantine/core';
import classes from './UserButton.module.css';

export function UserButton() {
  return (
    <UnstyledButton className={classes.user}>
      <Group>
        <Avatar
          src="https://raw.githubusercontent.com/mantinedev/mantine/master/.demo/avatars/avatar-8.png"
          radius="xl"
          alt="Harriette Spoonlicker"
        />

        <div style={{ flex: 1 }}>
          <Text size="sm" fw={500}>
            Harriette Spoonlicker
          </Text>

          <Text c="dimmed" size="xs">
            hspoonlicker@outlook.com
          </Text>
        </div>

        <IconChevronRight size={14} stroke={1.5} />
      </Group>
    </UnstyledButton>
  );
}
```

## UserButton.module.css

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/UserButton/UserButton.module.css) · SHA-256: `4c7460be18f75e6ec5e9dba87393f303d42302ef1d6f10f9a837caa53e1825ac`

```css
.user {
  display: block;
  width: 100%;
  padding: var(--mantine-spacing-md);
  color: light-dark(var(--mantine-color-black), var(--mantine-color-dark-0));

  @mixin hover {
    background-color: light-dark(var(--mantine-color-gray-0), var(--mantine-color-dark-8));
  }
}
```

