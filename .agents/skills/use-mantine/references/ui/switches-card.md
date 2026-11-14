# Card with switches

Group: Application UI · Category: app-cards

[Live preview](https://ui.mantine.dev/component/switches-card/) · [Pinned source](https://github.com/mantinedev/ui.mantine.dev/tree/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/SwitchesCard)

Retrieved: 2026-11-13. Revision: `963b955c5cef4bcc6008d40a0431e46ef771c254`. MIT license: [LICENSE](LICENSE.txt).
Upstream example, not a tested application feature. Read [adaptation workflow](../ui-patterns.md)
before copying. Copy required helper files/styles as well as the main component.

## Integration inputs

- Imported packages: `@mantine/core`.
- Original source directory: `lib/SwitchesCard/`.
- Source project dependency versions: [manifest](manifest.json). Match the target project, not blindly these versions.

## Preview metadata

```json
{
  "title": "Card with switches",
  "category": "app-cards",
  "responsive": true,
  "dimmed": true,
  "canvas": {
    "center": true,
    "maxWidth": 540
  }
}
```

## SwitchesCard.tsx

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/SwitchesCard/SwitchesCard.tsx) · SHA-256: `353e431aeccc1f5bcd90c3a8951bb5c0855629381dce0394aa0934db84c60d10`

```tsx
import { Card, Group, Switch, Text } from '@mantine/core';
import classes from './SwitchesCard.module.css';

const data = [
  { title: 'Messages', description: 'Direct messages you have received from other users' },
  { title: 'Review requests', description: 'Code review requests from your team members' },
  { title: 'Comments', description: 'Daily digest with comments on your posts' },
  {
    title: 'Recommendations',
    description: 'Digest with best community posts from previous week',
  },
];

export function SwitchesCard() {
  const items = data.map((item) => (
    <Group justify="space-between" className={classes.item} wrap="nowrap" gap="xl" key={item.title}>
      <div>
        <Text>{item.title}</Text>
        <Text size="xs" c="dimmed">
          {item.description}
        </Text>
      </div>
      <Switch
        onLabel="ON"
        offLabel="OFF"
        className={classes.switch}
        size="lg"
        aria-label={item.title}
      />
    </Group>
  ));

  return (
    <Card withBorder radius="md" p="xl" className={classes.card}>
      <Text fz="lg" className={classes.title} fw={500}>
        Configure notifications
      </Text>
      <Text fz="xs" c="dimmed" mt={3} mb="xl">
        Choose what notifications you want to receive
      </Text>
      {items}
    </Card>
  );
}
```

## SwitchesCard.module.css

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/SwitchesCard/SwitchesCard.module.css) · SHA-256: `296c43f698214842820ef0918ccd5908b9d1717edeb0495fd76fcdf219c40cff`

```css
.card {
  background-color: var(--mantine-color-body);
}

.item {
  & + & {
    padding-top: var(--mantine-spacing-sm);
    margin-top: var(--mantine-spacing-sm);
    border-top: 1px solid light-dark(var(--mantine-color-gray-2), var(--mantine-color-dark-4));
  }
}

.switch {
  & * {
    cursor: pointer;
  }
}

.title {
  line-height: 1;
}
```

