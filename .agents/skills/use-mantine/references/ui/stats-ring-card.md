# Stats card with progress

Group: Application UI · Category: app-cards

[Live preview](https://ui.mantine.dev/component/stats-ring-card/) · [Pinned source](https://github.com/mantinedev/ui.mantine.dev/tree/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/StatsRingCard)

Retrieved: 2026-11-13. Revision: `963b955c5cef4bcc6008d40a0431e46ef771c254`. MIT license: [LICENSE](LICENSE.txt).
Upstream example, not a tested application feature. Read [adaptation workflow](../ui-patterns.md)
before copying. Copy required helper files/styles as well as the main component.

## Integration inputs

- Imported packages: `@mantine/core`.
- Original source directory: `lib/StatsRingCard/`.
- Source project dependency versions: [manifest](manifest.json). Match the target project, not blindly these versions.

## Preview metadata

```json
{
  "title": "Stats card with progress",
  "category": "app-cards",
  "responsive": true,
  "dimmed": true,
  "canvas": {
    "center": true,
    "maxWidth": 420
  }
}
```

## StatsRingCard.tsx

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/StatsRingCard/StatsRingCard.tsx) · SHA-256: `dc11013f75c5de6920941fb08f8c8bf6c468e4fc3f4bb160034319c3fe380e88`

```tsx
import { Card, Group, RingProgress, Text, useMantineTheme } from '@mantine/core';
import classes from './StatsRingCard.module.css';

const stats = [
  { value: 447, label: 'Remaining' },
  { value: 76, label: 'In progress' },
];

export function StatsRingCard() {
  const theme = useMantineTheme();
  const completed = 1887;
  const total = 2334;
  const items = stats.map((stat) => (
    <div key={stat.label}>
      <Text className={classes.label}>{stat.value}</Text>
      <Text size="xs" c="dimmed">
        {stat.label}
      </Text>
    </div>
  ));

  return (
    <Card withBorder p="xl" radius="md" className={classes.card}>
      <div className={classes.inner}>
        <div>
          <Text fz="xl" className={classes.label}>
            Project tasks
          </Text>
          <div>
            <Text className={classes.lead} mt={30}>
              1887
            </Text>
            <Text fz="xs" c="dimmed">
              Completed
            </Text>
          </div>
          <Group mt="lg">{items}</Group>
        </div>

        <div className={classes.ring}>
          <RingProgress
            roundCaps
            thickness={6}
            size={150}
            sections={[{ value: (completed / total) * 100, color: theme.primaryColor }]}
            label={
              <div>
                <Text ta="center" fz="lg" className={classes.label}>
                  {((completed / total) * 100).toFixed(0)}%
                </Text>
                <Text ta="center" fz="xs" c="dimmed">
                  Completed
                </Text>
              </div>
            }
          />
        </div>
      </div>
    </Card>
  );
}
```

## StatsRingCard.module.css

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/StatsRingCard/StatsRingCard.module.css) · SHA-256: `9ff0147186d6ac1bda6b28ee46fcaca06472ae5ee2c18efd5ba837dc359229b8`

```css
.card {
  background-color: var(--mantine-color-body);
}

.label {
  font-family: Outfit, var(--mantine-font-family);
  font-weight: 700;
  line-height: 1;
}

.lead {
  font-family: Outfit, var(--mantine-font-family);
  font-weight: 700;
  font-size: 22px;
  line-height: 1;
}

.inner {
  display: flex;

  @media (max-width: $mantine-breakpoint-xs) {
    flex-direction: column;
  }
}

.ring {
  flex: 1;
  display: flex;
  justify-content: flex-end;

  @media (max-width: $mantine-breakpoint-xs) {
    justify-content: center;
    margin-top: var(--mantine-spacing-md);
  }
}
```

