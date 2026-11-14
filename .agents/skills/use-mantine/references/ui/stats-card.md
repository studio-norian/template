# Card with progress

Group: Application UI · Category: stats

[Live preview](https://ui.mantine.dev/component/stats-card/) · [Pinned source](https://github.com/mantinedev/ui.mantine.dev/tree/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/StatsCard)

Retrieved: 2026-11-13. Revision: `963b955c5cef4bcc6008d40a0431e46ef771c254`. MIT license: [LICENSE](LICENSE.txt).
Upstream example, not a tested application feature. Read [adaptation workflow](../ui-patterns.md)
before copying. Copy required helper files/styles as well as the main component.

## Integration inputs

- Imported packages: `@mantine/core`, `@tabler/icons-react`.
- Original source directory: `lib/StatsCard/`.
- Source project dependency versions: [manifest](manifest.json). Match the target project, not blindly these versions.

## Preview metadata

```json
{
  "title": "Card with progress",
  "category": "stats",
  "dimmed": true,
  "canvas": {
    "center": true,
    "maxWidth": 320
  }
}
```

## StatsCard.tsx

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/StatsCard/StatsCard.tsx) · SHA-256: `8e939c9c9be096736b5cab5fb6fcfee504ea44e54660f9e73625f657fbae0598`

```tsx
import { IconSwimming } from '@tabler/icons-react';
import { Badge, Group, Paper, Progress, Text, ThemeIcon } from '@mantine/core';
import classes from './StatsCard.module.css';

export function StatsCard() {
  return (
    <Paper radius="md" withBorder className={classes.card} mt={20}>
      <ThemeIcon className={classes.icon} size={60} radius={60}>
        <IconSwimming size={32} stroke={1.5} />
      </ThemeIcon>

      <Text ta="center" fw={700} className={classes.title}>
        Swimming challenge
      </Text>
      <Text c="dimmed" ta="center" fz="sm">
        32 km / week
      </Text>

      <Group justify="space-between" mt="xs">
        <Text fz="sm" c="dimmed">
          Progress
        </Text>
        <Text fz="sm" c="dimmed">
          62%
        </Text>
      </Group>

      <Progress value={62} mt={5} aria-label="Progress" />

      <Group justify="space-between" mt="md">
        <Text fz="sm">20 / 36 km</Text>
        <Badge size="sm">4 days left</Badge>
      </Group>
    </Paper>
  );
}
```

## StatsCard.module.css

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/StatsCard/StatsCard.module.css) · SHA-256: `c9718cbe3c8c8f3bb8021b47eeeadbdb7e1dc44120d0fe30bbad1df9c1860822`

```css
.card {
  position: relative;
  overflow: visible;
  padding: var(--mantine-spacing-xl);
  padding-top: calc(var(--mantine-spacing-xl) * 1.5 + 20px);
}

.icon {
  position: absolute;
  top: -20px;
  left: calc(50% - 30px);
}

.title {
  font-family: Outfit, var(--mantine-font-family);
  line-height: 1;
}
```

