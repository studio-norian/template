# Grouped stats

Group: Application UI · Category: stats

[Live preview](https://ui.mantine.dev/component/stats-group/) · [Pinned source](https://github.com/mantinedev/ui.mantine.dev/tree/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/StatsGroup)

Retrieved: 2026-11-13. Revision: `963b955c5cef4bcc6008d40a0431e46ef771c254`. MIT license: [LICENSE](LICENSE.txt).
Upstream example, not a tested application feature. Read [adaptation workflow](../ui-patterns.md)
before copying. Copy required helper files/styles as well as the main component.

## Integration inputs

- Imported packages: `@mantine/core`.
- Original source directory: `lib/StatsGroup/`.
- Source project dependency versions: [manifest](manifest.json). Match the target project, not blindly these versions.

## Preview metadata

```json
{
  "title": "Grouped stats",
  "category": "stats",
  "responsive": true,
  "canvas": {
    "center": true,
    "maxWidth": 920
  }
}
```

## StatsGroup.tsx

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/StatsGroup/StatsGroup.tsx) · SHA-256: `6972ade24ee7d6c46c9162123c30d48442dda016780cfe9e2e05d130a08c8041`

```tsx
import { Text } from '@mantine/core';
import classes from './StatsGroup.module.css';

const data = [
  {
    title: 'Page views',
    stats: '456,133',
    description: '24% more than in the same month last year, 33% more that two years ago',
  },
  {
    title: 'New users',
    stats: '2,175',
    description: '13% less compared to last month, new user engagement up by 6%',
  },
  {
    title: 'Completed orders',
    stats: '1,994',
    description: '1994 orders were completed this month, 97% satisfaction rate',
  },
];

export function StatsGroup() {
  const stats = data.map((stat) => (
    <div key={stat.title} className={classes.stat}>
      <Text className={classes.count}>{stat.stats}</Text>
      <Text className={classes.title}>{stat.title}</Text>
      <Text className={classes.description}>{stat.description}</Text>
    </div>
  ));
  return <div className={classes.root}>{stats}</div>;
}
```

## StatsGroup.module.css

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/StatsGroup/StatsGroup.module.css) · SHA-256: `57c031bd745437d9b7ce7681004125b422ce394370296c1dacbe5461c0b469bf`

```css
.root {
  display: flex;
  background-image: linear-gradient(
    -60deg,
    var(--mantine-color-blue-4) 0%,
    var(--mantine-color-blue-7) 100%
  );
  padding: calc(var(--mantine-spacing-xl) * 1.5);
  border-radius: var(--mantine-radius-md);

  @media (max-width: $mantine-breakpoint-sm) {
    flex-direction: column;
  }
}

.title {
  color: var(--mantine-color-white);
  text-transform: uppercase;
  font-weight: 700;
  font-size: var(--mantine-font-size-sm);
}

.count {
  color: var(--mantine-color-white);
  font-size: 32px;
  line-height: 1;
  font-weight: 700;
  margin-bottom: var(--mantine-spacing-md);
  font-family: Outfit, var(--mantine-font-family);
}

.description {
  color: var(--mantine-color-blue-0);
  font-size: var(--mantine-font-size-sm);
  margin-top: 5px;
}

.stat {
  flex: 1;

  & + & {
    padding-left: var(--mantine-spacing-xl);
    margin-left: var(--mantine-spacing-xl);
    border-left: 1px solid var(--mantine-color-blue-3);

    @media (max-width: $mantine-breakpoint-sm) {
      padding-left: 0;
      margin-left: 0;
      border-left: 0;
      padding-top: var(--mantine-spacing-xl);
      margin-top: var(--mantine-spacing-xl);
      border-top: 1px solid var(--mantine-color-blue-3);
    }
  }
}
```

