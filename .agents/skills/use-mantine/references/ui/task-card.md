# Tasks card

Group: Application UI · Category: app-cards

[Live preview](https://ui.mantine.dev/component/task-card/) · [Pinned source](https://github.com/mantinedev/ui.mantine.dev/tree/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/TaskCard)

Retrieved: 2026-11-13. Revision: `963b955c5cef4bcc6008d40a0431e46ef771c254`. MIT license: [LICENSE](LICENSE.txt).
Upstream example, not a tested application feature. Read [adaptation workflow](../ui-patterns.md)
before copying. Copy required helper files/styles as well as the main component.

## Integration inputs

- Imported packages: `@mantine/core`, `@mantinex/mantine-logo`, `@tabler/icons-react`.
- Original source directory: `lib/TaskCard/`.
- Source project dependency versions: [manifest](manifest.json). Match the target project, not blindly these versions.

## Preview metadata

```json
{
  "title": "Tasks card",
  "category": "app-cards",
  "dimmed": true,
  "changelog": "september-2022",
  "canvas": {
    "center": true,
    "maxWidth": 360
  }
}
```

## External URLs in source

These URLs remain upstream references, not downloaded assets. Replace demo imagery/links
with project-owned content; verify offline availability when required.

- https://raw.githubusercontent.com/mantinedev/mantine/master/.demo/avatars/avatar-2.png
- https://raw.githubusercontent.com/mantinedev/mantine/master/.demo/avatars/avatar-4.png
- https://raw.githubusercontent.com/mantinedev/mantine/master/.demo/avatars/avatar-7.png

## TaskCard.tsx

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/TaskCard/TaskCard.tsx) · SHA-256: `e227040ad30d38fecfa5424c5b6d0be0dd143a386e1215bba80741059705ba75`

```tsx
import { IconUpload } from '@tabler/icons-react';
import { ActionIcon, Avatar, Badge, Card, Group, Progress, Text } from '@mantine/core';
import { MantineLogo } from '@mantinex/mantine-logo';

const avatars = [
  'https://raw.githubusercontent.com/mantinedev/mantine/master/.demo/avatars/avatar-2.png',
  'https://raw.githubusercontent.com/mantinedev/mantine/master/.demo/avatars/avatar-4.png',
  'https://raw.githubusercontent.com/mantinedev/mantine/master/.demo/avatars/avatar-7.png',
];

export function TaskCard() {
  return (
    <Card withBorder padding="lg" radius="md">
      <Group justify="space-between">
        <MantineLogo type="mark" size={32} />
        <Badge>12 days left</Badge>
      </Group>

      <Text fz="lg" fw={500} mt="md">
        5.3 minor release (September 2022)
      </Text>
      <Text fz="sm" c="dimmed" mt={5}>
        Form context management, Switch, Grid and Indicator components improvements, new hook and
        10+ other changes
      </Text>

      <Text c="dimmed" fz="sm" mt="md">
        Tasks completed:{' '}
        <Text span fw={500} c="bright">
          23/36
        </Text>
      </Text>

      <Progress value={(23 / 36) * 100} mt={5} aria-label="Task completion" />

      <Group justify="space-between" mt="md">
        <Avatar.Group spacing="sm">
          <Avatar src={avatars[0]} radius="xl" alt="Avatar 1" />
          <Avatar src={avatars[1]} radius="xl" alt="Avatar 2" />
          <Avatar src={avatars[2]} radius="xl" alt="Avatar 3" />
          <Avatar radius="xl" alt="More users">
            +5
          </Avatar>
        </Avatar.Group>
        <ActionIcon variant="default" size="lg" radius="md" aria-label="Upload">
          <IconUpload size={18} />
        </ActionIcon>
      </Group>
    </Card>
  );
}
```

