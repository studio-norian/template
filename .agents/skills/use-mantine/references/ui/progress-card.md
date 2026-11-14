# Progress card

Group: Application UI · Category: stats

[Live preview](https://ui.mantine.dev/component/progress-card/) · [Pinned source](https://github.com/mantinedev/ui.mantine.dev/tree/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/ProgressCard)

Retrieved: 2026-11-13. Revision: `963b955c5cef4bcc6008d40a0431e46ef771c254`. MIT license: [LICENSE](LICENSE.txt).
Upstream example, not a tested application feature. Read [adaptation workflow](../ui-patterns.md)
before copying. Copy required helper files/styles as well as the main component.

## Integration inputs

- Imported packages: `@mantine/core`.
- Original source directory: `lib/ProgressCard/`.
- Source project dependency versions: [manifest](manifest.json). Match the target project, not blindly these versions.

## Preview metadata

```json
{
  "title": "Progress card",
  "category": "stats",
  "changelog": "september-2022",
  "dimmed": true,
  "canvas": {
    "center": true,
    "maxWidth": 380
  }
}
```

## ProgressCard.tsx

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/ProgressCard/ProgressCard.tsx) · SHA-256: `418722beeac1dc3b493104ed633105bcb8d2cf6b9243bcc0af3d478884b8a522`

```tsx
import { Card, Progress, Text } from '@mantine/core';

export function ProgressCard() {
  return (
    <Card withBorder radius="md" padding="xl" bg="var(--mantine-color-body)">
      <Text fz="xs" tt="uppercase" fw={700} c="dimmed">
        Monthly goal
      </Text>
      <Text fz="lg" fw={500}>
        $5.431 / $10.000
      </Text>
      <Progress value={54.31} mt="md" size="lg" radius="xl" aria-label="Monthly goal progress" />
    </Card>
  );
}
```

