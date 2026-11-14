# Copy to clipboard button

Group: Application UI · Category: buttons

[Live preview](https://ui.mantine.dev/component/button-copy/) · [Pinned source](https://github.com/mantinedev/ui.mantine.dev/tree/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/ButtonCopy)

Retrieved: 2026-11-13. Revision: `963b955c5cef4bcc6008d40a0431e46ef771c254`. MIT license: [LICENSE](LICENSE.txt).
Upstream example, not a tested application feature. Read [adaptation workflow](../ui-patterns.md)
before copying. Copy required helper files/styles as well as the main component.

## Integration inputs

- Imported packages: `@mantine/core`, `@mantine/hooks`, `@tabler/icons-react`.
- Original source directory: `lib/ButtonCopy/`.
- Source project dependency versions: [manifest](manifest.json). Match the target project, not blindly these versions.

## Preview metadata

```json
{
  "title": "Copy to clipboard button",
  "category": "buttons",
  "canvas": {
    "center": true,
    "maxWidth": 240
  }
}
```

## External URLs in source

These URLs remain upstream references, not downloaded assets. Replace demo imagery/links
with project-owned content; verify offline availability when required.

- https://www.youtube.com/watch?v=dQw4w9WgXcQ

## ButtonCopy.tsx

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/ButtonCopy/ButtonCopy.tsx) · SHA-256: `53e369e88d022d89cd36480250051af6efa1b9fd090a5e26573d9da3f2c272e3`

```tsx
import { IconCheck, IconCopy } from '@tabler/icons-react';
import { Button, Tooltip } from '@mantine/core';
import { useClipboard } from '@mantine/hooks';

export function ButtonCopy() {
  const clipboard = useClipboard();
  return (
    <Tooltip
      label="Link copied!"
      offset={5}
      position="bottom"
      radius="xl"
      transitionProps={{ duration: 100, transition: 'slide-down' }}
      opened={clipboard.copied}
    >
      <Button
        variant="light"
        rightSection={
          clipboard.copied ? (
            <IconCheck size={20} stroke={1.5} />
          ) : (
            <IconCopy size={20} stroke={1.5} />
          )
        }
        radius="xl"
        size="md"
        pr={14}
        h={48}
        styles={{ section: { marginLeft: 22 } }}
        onClick={() => clipboard.copy('https://www.youtube.com/watch?v=dQw4w9WgXcQ')}
      >
        Copy link to clipboard
      </Button>
    </Tooltip>
  );
}
```

