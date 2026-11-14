# Button with loading progress

Group: Application UI · Category: buttons

[Live preview](https://ui.mantine.dev/component/button-progress/) · [Pinned source](https://github.com/mantinedev/ui.mantine.dev/tree/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/ButtonProgress)

Retrieved: 2026-11-13. Revision: `963b955c5cef4bcc6008d40a0431e46ef771c254`. MIT license: [LICENSE](LICENSE.txt).
Upstream example, not a tested application feature. Read [adaptation workflow](../ui-patterns.md)
before copying. Copy required helper files/styles as well as the main component.

## Integration inputs

- Imported packages: `@mantine/core`, `@mantine/hooks`, `react`.
- Original source directory: `lib/ButtonProgress/`.
- Source project dependency versions: [manifest](manifest.json). Match the target project, not blindly these versions.

## Preview metadata

```json
{
  "title": "Button with loading progress",
  "category": "buttons",
  "canvas": {
    "center": true,
    "maxWidth": 220
  }
}
```

## ButtonProgress.tsx

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/ButtonProgress/ButtonProgress.tsx) · SHA-256: `151cfeb277f0fa483024674a8f931f33a149f444152f05f1fc2cd63e2df3a8c0`

```tsx
import { useState } from 'react';
import { Button, Progress, rgba, useMantineTheme } from '@mantine/core';
import { useInterval } from '@mantine/hooks';
import classes from './ButtonProgress.module.css';

export function ButtonProgress() {
  const theme = useMantineTheme();
  const [progress, setProgress] = useState(0);
  const [loaded, setLoaded] = useState(false);

  const interval = useInterval(
    () =>
      setProgress((current) => {
        if (current < 100) {
          return current + 1;
        }

        interval.stop();
        setLoaded(true);
        return 0;
      }),
    20
  );

  return (
    <Button
      fullWidth
      className={classes.button}
      onClick={() => (loaded ? setLoaded(false) : !interval.active && interval.start())}
      color={loaded ? 'teal' : theme.primaryColor}
      radius="md"
    >
      <div className={classes.label}>
        {progress !== 0 ? 'Uploading files' : loaded ? 'Files uploaded' : 'Upload files'}
      </div>
      {progress !== 0 && (
        <Progress
          value={progress}
          className={classes.progress}
          color={rgba(theme.colors.blue[2], 0.35)}
          radius="sm"
        />
      )}
    </Button>
  );
}
```

## ButtonProgress.module.css

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/ButtonProgress/ButtonProgress.module.css) · SHA-256: `871adfe8204bce1db33b86809919039a96da0f8a5f553e4559fc4f15fee5bf0b`

```css
.button {
  position: relative;
  transition: background-color 150ms ease;
}

.progress {
  position: absolute;
  top: -1px;
  left: -1px;
  right: -1px;
  bottom: -1px;
  height: auto;
  background-color: transparent;
  z-index: 0;
}

.label {
  position: relative;
  z-index: 1;
}
```

