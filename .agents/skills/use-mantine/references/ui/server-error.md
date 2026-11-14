# 500 page

Group: Page sections · Category: error-pages

[Live preview](https://ui.mantine.dev/component/server-error/) · [Pinned source](https://github.com/mantinedev/ui.mantine.dev/tree/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/ServerError)

Retrieved: 2026-11-13. Revision: `963b955c5cef4bcc6008d40a0431e46ef771c254`. MIT license: [LICENSE](LICENSE.txt).
Upstream example, not a tested application feature. Read [adaptation workflow](../ui-patterns.md)
before copying. Copy required helper files/styles as well as the main component.

## Integration inputs

- Imported packages: `@mantine/core`.
- Original source directory: `lib/ServerError/`.
- Source project dependency versions: [manifest](manifest.json). Match the target project, not blindly these versions.

## Preview metadata

```json
{
  "title": "500 page",
  "category": "error-pages",
  "responsive": true,
  "canvas": {
    "center": false
  }
}
```

## ServerError.tsx

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/ServerError/ServerError.tsx) · SHA-256: `b383e19d98e7539e95c2fced43e96225c8a689e7068a6372d088f5930a68c29c`

```tsx
import { Button, Container, Group, Text, Title } from '@mantine/core';
import classes from './ServerError.module.css';

export function ServerError() {
  return (
    <div className={classes.root}>
      <Container>
        <div className={classes.label}>500</div>
        <Title className={classes.title}>Something bad just happened...</Title>
        <Text size="lg" ta="center" className={classes.description}>
          Our servers could not handle your request. Don&apos;t worry, our development team was
          already notified. Try refreshing the page.
        </Text>
        <Group justify="center">
          <Button variant="white" size="md">
            Refresh the page
          </Button>
        </Group>
      </Container>
    </div>
  );
}
```

## ServerError.module.css

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/ServerError/ServerError.module.css) · SHA-256: `eb67aee24e3bb120c83c756b8fb41b3da9b2fa60d02526ad788efb6ad34c856e`

```css
.root {
  padding-top: 80px;
  padding-bottom: 120px;
  background-color: var(--mantine-color-blue-filled);
}

.label {
  text-align: center;
  font-weight: 500;
  font-size: 220px;
  line-height: 1;
  margin-bottom: calc(var(--mantine-spacing-xl) * 1.5);
  color: var(--mantine-color-blue-3);

  @media (max-width: $mantine-breakpoint-sm) {
    font-size: 120px;
  }
}

.title {
  font-family: Outfit, var(--mantine-font-family);
  text-align: center;
  font-weight: 500;
  font-size: 38px;
  color: var(--mantine-color-white);

  @media (max-width: $mantine-breakpoint-sm) {
    font-size: 32px;
  }
}

.description {
  max-width: 540px;
  margin: auto;
  margin-top: var(--mantine-spacing-xl);
  margin-bottom: calc(var(--mantine-spacing-xl) * 1.5);
  color: var(--mantine-color-blue-1);
}
```

