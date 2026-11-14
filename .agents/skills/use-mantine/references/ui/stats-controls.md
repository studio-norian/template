# Stats with controls

Group: Application UI · Category: stats

[Live preview](https://ui.mantine.dev/component/stats-controls/) · [Pinned source](https://github.com/mantinedev/ui.mantine.dev/tree/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/StatsControls)

Retrieved: 2026-11-13. Revision: `963b955c5cef4bcc6008d40a0431e46ef771c254`. MIT license: [LICENSE](LICENSE.txt).
Upstream example, not a tested application feature. Read [adaptation workflow](../ui-patterns.md)
before copying. Copy required helper files/styles as well as the main component.

## Integration inputs

- Imported packages: `@mantine/core`, `@tabler/icons-react`, `dayjs`, `react`.
- Original source directory: `lib/StatsControls/`.
- Source project dependency versions: [manifest](manifest.json). Match the target project, not blindly these versions.

## Preview metadata

```json
{
  "title": "Stats with controls",
  "category": "stats",
  "responsive": true,
  "canvas": {
    "center": true,
    "maxWidth": 500
  }
}
```

## StatsControls.tsx

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/StatsControls/StatsControls.tsx) · SHA-256: `8ac9e50452e4bc50eddb964bf5208a09326c90a9b65a35dc05ff40a98926ea2a`

```tsx
import dayjs from 'dayjs';
import { useState } from 'react';
import {
  IconBike,
  IconChevronDown,
  IconChevronUp,
  IconRun,
  IconSwimming,
} from '@tabler/icons-react';
import { Group, Paper, Text, UnstyledButton } from '@mantine/core';
import classes from './StatsControls.module.css';

const data = [
  { icon: IconRun, label: 'Running', distance: 8 },
  { icon: IconSwimming, label: 'Swimming', distance: 5 },
  { icon: IconBike, label: 'Bike', distance: 6 },
];

export function StatsControls() {
  const [date, setDate] = useState(new Date(2021, 9, 24));

  const stats = data.map((stat) => (
    <Paper className={classes.stat} radius="md" shadow="md" p="xs" key={stat.label}>
      <stat.icon size={32} className={classes.icon} stroke={1.5} />
      <div>
        <Text className={classes.label}>{stat.label}</Text>
        <Text fz="xs" className={classes.count}>
          <span className={classes.value}>{stat.distance}km</span> / 10km
        </Text>
      </div>
    </Paper>
  ));

  return (
    <div className={classes.root}>
      <div className={classes.controls}>
        <UnstyledButton
          className={classes.control}
          onClick={() => setDate((current) => dayjs(current).add(1, 'day').toDate())}
          aria-label="Next day"
        >
          <IconChevronUp size={16} className={classes.controlIcon} stroke={1.5} />
        </UnstyledButton>

        <div className={classes.date}>
          <Text className={classes.day}>{dayjs(date).format('DD')}</Text>
          <Text className={classes.month}>{dayjs(date).format('MMMM')}</Text>
        </div>

        <UnstyledButton
          className={classes.control}
          onClick={() => setDate((current) => dayjs(current).subtract(1, 'day').toDate())}
          aria-label="Previous day"
        >
          <IconChevronDown size={16} className={classes.controlIcon} stroke={1.5} />
        </UnstyledButton>
      </div>
      <Group style={{ flex: 1 }}>{stats}</Group>
    </div>
  );
}
```

## StatsControls.module.css

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/StatsControls/StatsControls.module.css) · SHA-256: `308e677a35504570a3b6cfbfcb5aa508c38c72f9dcae5d81062cafad50a35ed3`

```css
.root {
  background-image: linear-gradient(
    -60deg,
    var(--mantine-color-blue-4) 0%,
    var(--mantine-color-blue-7) 100%
  );
  padding: var(--mantine-spacing-xl);
  border-radius: var(--mantine-radius-md);
  display: flex;

  @media (max-width: $mantine-breakpoint-xs) {
    flex-direction: column;
  }
}

.icon {
  margin-left: auto;
  margin-right: auto;
  margin-top: var(--mantine-spacing-lg);
  color: var(--mantine-color-blue-6);
}

.stat {
  min-width: 98px;
  padding-top: var(--mantine-spacing-xl);
  min-height: 140px;
  display: flex;
  flex: 1;
  flex-direction: column;
  justify-content: space-between;
  background-color: var(--mantine-color-white);
}

.label {
  text-transform: uppercase;
  font-weight: 700;
  font-size: var(--mantine-font-size-xs);
  font-family: Outfit, var(--mantine-font-family);
  color: var(--mantine-color-gray-6);
  line-height: 1.2;
}

.value {
  font-size: var(--mantine-font-size-sm);
  font-weight: 700;
  color: var(--mantine-color-black);
}

.count {
  color: var(--mantine-color-gray-6);
}

.day {
  font-size: 44px;
  font-weight: 700;
  color: var(--mantine-color-white);
  line-height: 1;
  text-align: center;
  margin-bottom: 5px;
  font-family: Outfit, var(--mantine-font-family);
}

.month {
  font-size: var(--mantine-font-size-sm);
  color: var(--mantine-color-white);
  line-height: 1;
  text-align: center;
}

.controls {
  display: flex;
  flex-direction: column;
  margin-right: calc(var(--mantine-spacing-xl) * 2);

  @media (max-width: $mantine-breakpoint-xs) {
    flex-direction: row;
    align-items: center;
    margin-right: 0;
    margin-bottom: var(--mantine-spacing-xl);
  }
}

.date {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.control {
  height: 28px;
  width: 100%;
  color: var(--mantine-color-blue-2);
  display: flex;
  justify-content: center;
  align-items: center;
  border-radius: var(--mantine-radius-md);
  transition: background-color 50ms ease;

  @media (max-width: $mantine-breakpoint-xs) {
    height: 34px;
    width: 34px;
  }

  @mixin hover {
    background-color: var(--mantine-color-blue-5);
    color: var(--mantine-color-white);
  }
}

.controlIcon {
  @media (max-width: $mantine-breakpoint-xs) {
    transform: rotate(-90deg);
  }
}
```

