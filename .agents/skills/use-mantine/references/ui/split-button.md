# Split button

Group: Application UI · Category: buttons

[Live preview](https://ui.mantine.dev/component/split-button/) · [Pinned source](https://github.com/mantinedev/ui.mantine.dev/tree/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/SplitButton)

Retrieved: 2026-11-13. Revision: `963b955c5cef4bcc6008d40a0431e46ef771c254`. MIT license: [LICENSE](LICENSE.txt).
Upstream example, not a tested application feature. Read [adaptation workflow](../ui-patterns.md)
before copying. Copy required helper files/styles as well as the main component.

## Integration inputs

- Imported packages: `@mantine/core`, `@tabler/icons-react`.
- Original source directory: `lib/SplitButton/`.
- Source project dependency versions: [manifest](manifest.json). Match the target project, not blindly these versions.

## Preview metadata

```json
{
  "title": "Split button",
  "category": "buttons",
  "canvas": {
    "center": true,
    "maxWidth": 120
  }
}
```

## SplitButton.tsx

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/SplitButton/SplitButton.tsx) · SHA-256: `09443847b0cf800054cf62a87453e811dfbdc6d8f06cd710c40499cfbcfad589`

```tsx
import { IconBookmark, IconCalendar, IconChevronDown, IconTrash } from '@tabler/icons-react';
import { ActionIcon, Button, Group, Menu, useMantineTheme } from '@mantine/core';
import classes from './SplitButton.module.css';

export function SplitButton() {
  const theme = useMantineTheme();

  return (
    <Group wrap="nowrap" gap={0}>
      <Button className={classes.button}>Send</Button>
      <Menu transitionProps={{ transition: 'pop' }} position="bottom-end" withinPortal>
        <Menu.Target>
          <ActionIcon
            variant="filled"
            color={theme.primaryColor}
            size={36}
            className={classes.menuControl}
            aria-label="More options"
          >
            <IconChevronDown size={16} stroke={1.5} />
          </ActionIcon>
        </Menu.Target>
        <Menu.Dropdown>
          <Menu.Item
            leftSection={<IconCalendar size={16} stroke={1.5} color={theme.colors.blue[5]} />}
          >
            Schedule for later
          </Menu.Item>
          <Menu.Item
            leftSection={<IconBookmark size={16} stroke={1.5} color={theme.colors.blue[5]} />}
          >
            Save draft
          </Menu.Item>
          <Menu.Item
            leftSection={<IconTrash size={16} stroke={1.5} color={theme.colors.blue[5]} />}
          >
            Delete
          </Menu.Item>
        </Menu.Dropdown>
      </Menu>
    </Group>
  );
}
```

## SplitButton.module.css

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/SplitButton/SplitButton.module.css) · SHA-256: `b53b3f21206009ab7d8a8b95a9aa1c782d87156a1ab5fcdce64b455f2c2082c9`

```css
.button {
  border-top-right-radius: 0;
  border-bottom-right-radius: 0;
}

.menuControl {
  border-top-left-radius: 0;
  border-bottom-left-radius: 0;
  border: 0;
  border-left: 1px solid var(--mantine-color-body);
}
```

