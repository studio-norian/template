# Simple footer

Group: Application UI · Category: footers

[Live preview](https://ui.mantine.dev/component/footer-simple/) · [Pinned source](https://github.com/mantinedev/ui.mantine.dev/tree/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/FooterSimple)

Retrieved: 2026-11-13. Revision: `963b955c5cef4bcc6008d40a0431e46ef771c254`. MIT license: [LICENSE](LICENSE.txt).
Upstream example, not a tested application feature. Read [adaptation workflow](../ui-patterns.md)
before copying. Copy required helper files/styles as well as the main component.

## Integration inputs

- Imported packages: `@mantine/core`, `@mantinex/mantine-logo`.
- Original source directory: `lib/FooterSimple/`.
- Source project dependency versions: [manifest](manifest.json). Match the target project, not blindly these versions.

## Preview metadata

```json
{
  "title": "Simple footer",
  "category": "footers",
  "responsive": true,
  "canvas": {
    "center": false
  }
}
```

## FooterSimple.tsx

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/FooterSimple/FooterSimple.tsx) · SHA-256: `b4d31e4ea8f36c2eb5c769c3883f19e6f20fd36ab1000c869a195e9ed471e957`

```tsx
import { Anchor, Container, Group } from '@mantine/core';
import { MantineLogo } from '@mantinex/mantine-logo';
import classes from './FooterSimple.module.css';

const links = [
  { link: '#', label: 'Contact' },
  { link: '#', label: 'Privacy' },
  { link: '#', label: 'Blog' },
  { link: '#', label: 'Careers' },
];

export function FooterSimple() {
  const items = links.map((link) => (
    <Anchor<'a'>
      c="dimmed"
      key={link.label}
      href={link.link}
      onClick={(event) => event.preventDefault()}
      size="sm"
    >
      {link.label}
    </Anchor>
  ));

  return (
    <div className={classes.footer}>
      <Container className={classes.inner}>
        <MantineLogo size={28} />
        <Group className={classes.links}>{items}</Group>
      </Container>
    </div>
  );
}
```

## FooterSimple.module.css

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/FooterSimple/FooterSimple.module.css) · SHA-256: `d7bfab2e64e35cf24069a5d24a2b468db55247b7e6d8d2477447f5b06dca6523`

```css
.footer {
  margin-top: 120px;
  border-top: 1px solid light-dark(var(--mantine-color-gray-2), var(--mantine-color-dark-5));
}

.inner {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: var(--mantine-spacing-xl);
  padding-bottom: var(--mantine-spacing-xl);

  @media (max-width: $mantine-breakpoint-xs) {
    flex-direction: column;
  }
}

.links {
  @media (max-width: $mantine-breakpoint-xs) {
    margin-top: var(--mantine-spacing-md);
  }
}
```

