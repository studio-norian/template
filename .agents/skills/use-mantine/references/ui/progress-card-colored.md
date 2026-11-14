# Progress card with color

Group: Application UI · Category: stats

[Live preview](https://ui.mantine.dev/component/progress-card-colored/) · [Pinned source](https://github.com/mantinedev/ui.mantine.dev/tree/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/ProgressCardColored)

Retrieved: 2026-11-13. Revision: `963b955c5cef4bcc6008d40a0431e46ef771c254`. MIT license: [LICENSE](LICENSE.txt).
Upstream example, not a tested application feature. Read [adaptation workflow](../ui-patterns.md)
before copying. Copy required helper files/styles as well as the main component.

## Integration inputs

- Imported packages: `@mantine/core`.
- Original source directory: `lib/ProgressCardColored/`.
- Source project dependency versions: [manifest](manifest.json). Match the target project, not blindly these versions.

## Preview metadata

```json
{
  "title": "Progress card with color",
  "category": "stats",
  "changelog": "september-2022",
  "dimmed": true,
  "canvas": {
    "center": true,
    "maxWidth": 380
  }
}
```

## ProgressCardColored.tsx

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/ProgressCardColored/ProgressCardColored.tsx) · SHA-256: `5376313b9cf94f5b602bdd11e2a1d3f7f7cab3c81ab30ff5f8034d766f9d18cd`

```tsx
import { Card, Progress, Text } from '@mantine/core';
import classes from './ProgressCardColored.module.css';

export function ProgressCardColored() {
  return (
    <Card withBorder radius="md" p="xl" className={classes.card}>
      <Text fz="xs" tt="uppercase" fw={700} className={classes.title}>
        Monthly goal
      </Text>
      <Text fz="lg" fw={500} className={classes.stats}>
        $5.431 / $10.000
      </Text>
      <Progress
        value={54.31}
        mt="md"
        size="lg"
        radius="xl"
        classNames={{
          root: classes.progressTrack,
          section: classes.progressSection,
        }}
        aria-label="Monthly goal progress"
      />
    </Card>
  );
}
```

## ProgressCardColored.module.css

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/ProgressCardColored/ProgressCardColored.module.css) · SHA-256: `bae27ad0eaa396889c537866e2e5bbb8559330f9c3c99c527c8747ed9404e0b9`

```css
.card {
  background-color: var(--mantine-color-blue-filled);
}

.title {
  color: var(--mantine-color-white);
  opacity: 0.65;
}

.stats {
  color: var(--mantine-color-white);
}

.progressSection {
  background-color: var(--mantine-color-white);
}

.progressTrack {
  background-color: var(--mantine-color-blue-3);
}
```

