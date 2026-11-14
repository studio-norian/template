# Card with stats

Group: Application UI · Category: app-cards

[Live preview](https://ui.mantine.dev/component/card-with-stats/) · [Pinned source](https://github.com/mantinedev/ui.mantine.dev/tree/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/CardWithStats)

Retrieved: 2026-11-13. Revision: `963b955c5cef4bcc6008d40a0431e46ef771c254`. MIT license: [LICENSE](LICENSE.txt).
Upstream example, not a tested application feature. Read [adaptation workflow](../ui-patterns.md)
before copying. Copy required helper files/styles as well as the main component.

## Integration inputs

- Imported packages: `@mantine/core`.
- Original source directory: `lib/CardWithStats/`.
- Source project dependency versions: [manifest](manifest.json). Match the target project, not blindly these versions.

## Preview metadata

```json
{
  "title": "Card with stats",
  "category": "app-cards",
  "dimmed": true,
  "canvas": {
    "center": true,
    "maxWidth": 320
  }
}
```

## External URLs in source

These URLs remain upstream references, not downloaded assets. Replace demo imagery/links
with project-owned content; verify offline availability when required.

- https://images.unsplash.com/photo-1581889470536-467bdbe30cd0?ixlib=rb-1.2.1&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=720&q=80

## CardWithStats.tsx

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/CardWithStats/CardWithStats.tsx) · SHA-256: `692238aa8f02795471272879acf56fa5ca7db07b6d56c4365dd4ac43ef02e5fc`

```tsx
import { Card, Group, Image, RingProgress, Text } from '@mantine/core';
import classes from './CardWithStats.module.css';

const stats = [
  { title: 'Distance', value: '27.4 km' },
  { title: 'Avg. speed', value: '9.6 km/h' },
  { title: 'Score', value: '88/100' },
];

export function CardWithStats() {
  const items = stats.map((stat) => (
    <div key={stat.title}>
      <Text size="xs" c="dimmed">
        {stat.title}
      </Text>
      <Text fw={500} size="sm">
        {stat.value}
      </Text>
    </div>
  ));

  return (
    <Card withBorder padding="lg" radius="md" className={classes.card}>
      <Card.Section>
        <Image
          src="https://images.unsplash.com/photo-1581889470536-467bdbe30cd0?ixlib=rb-1.2.1&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=720&q=80"
          alt="Running challenge"
          height={100}
        />
      </Card.Section>

      <Group justify="space-between" mt="lg">
        <Text className={classes.title}>Running challenge</Text>
        <Group gap={5}>
          <Text fz="xs" c="dimmed">
            80% completed
          </Text>
          <RingProgress size={18} thickness={2} sections={[{ value: 80, color: 'blue' }]} />
        </Group>
      </Group>
      <Text mt="sm" mb="md" c="dimmed" fz="xs">
        56 km this month • 17% improvement compared to last month • 443 place in global scoreboard
      </Text>
      <Card.Section className={classes.footer}>{items}</Card.Section>
    </Card>
  );
}
```

## CardWithStats.module.css

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/CardWithStats/CardWithStats.module.css) · SHA-256: `1471cc700b4d0181c08fa1c324db7c7896fb92e4848bfb17e24ccf199f91db81`

```css
.card {
  background-color: var(--mantine-color-body);
}

.footer {
  display: flex;
  justify-content: space-between;
  padding: var(--mantine-spacing-sm) var(--mantine-spacing-lg);
  border-top: 1px solid light-dark(var(--mantine-color-gray-2), var(--mantine-color-dark-5));
}

.title {
  font-family: Outfit, var(--mantine-font-family);
  font-weight: 500;
  line-height: 1;
  font-size: var(--mantine-font-size-sm);
}
```

