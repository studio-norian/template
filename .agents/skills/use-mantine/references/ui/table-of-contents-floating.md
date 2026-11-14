# Table of contents indicator

Group: Blog UI · Category: toc

[Live preview](https://ui.mantine.dev/component/table-of-contents-floating/) · [Pinned source](https://github.com/mantinedev/ui.mantine.dev/tree/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/TableOfContentsFloating)

Retrieved: 2026-11-13. Revision: `963b955c5cef4bcc6008d40a0431e46ef771c254`. MIT license: [LICENSE](LICENSE.txt).
Upstream example, not a tested application feature. Read [adaptation workflow](../ui-patterns.md)
before copying. Copy required helper files/styles as well as the main component.

## Integration inputs

- Imported packages: `@mantine/core`, `@tabler/icons-react`, `clsx`, `react`.
- Original source directory: `lib/TableOfContentsFloating/`.
- Source project dependency versions: [manifest](manifest.json). Match the target project, not blindly these versions.

## Preview metadata

```json
{
  "title": "Table of contents indicator",
  "category": "toc",
  "canvas": {
    "center": true,
    "maxWidth": 280
  }
}
```

## TableOfContentsFloating.tsx

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/TableOfContentsFloating/TableOfContentsFloating.tsx) · SHA-256: `536e728789d042d12e14991126dfc6280e1170b5ca3c6ab23bcdc9bdbb479e99`

```tsx
import { useState } from 'react';
import { IconListSearch } from '@tabler/icons-react';
import cx from 'clsx';
import { Box, Group, Text } from '@mantine/core';
import classes from './TableOfContentsFloating.module.css';

const links = [
  { label: 'Usage', link: '#usage', order: 1 },
  { label: 'Position and placement', link: '#position', order: 1 },
  { label: 'With other overlays', link: '#overlays', order: 1 },
  { label: 'Manage focus', link: '#focus', order: 1 },
  { label: 'Examples', link: '#1', order: 1 },
  { label: 'Show on focus', link: '#2', order: 2 },
  { label: 'Show on hover', link: '#3', order: 2 },
  { label: 'With form', link: '#4', order: 2 },
];

export function TableOfContentsFloating() {
  const [active, setActive] = useState(2);

  const items = links.map((item, index) => (
    <Box<'a'>
      component="a"
      href={item.link}
      onClick={(event) => {
        event.preventDefault();
        setActive(index);
      }}
      key={item.label}
      className={cx(classes.link, { [classes.linkActive]: active === index })}
      style={{ paddingLeft: `calc(${item.order} * var(--mantine-spacing-md))` }}
    >
      {item.label}
    </Box>
  ));

  return (
    <div className={classes.root}>
      <Group mb="md">
        <IconListSearch size={18} stroke={1.5} />
        <Text>Table of contents</Text>
      </Group>
      <div className={classes.links}>
        <div
          className={classes.indicator}
          style={{
            transform: `translateY(calc(${active} * var(--link-height) + var(--indicator-offset)))`,
          }}
        />
        {items}
      </div>
    </div>
  );
}
```

## TableOfContentsFloating.module.css

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/TableOfContentsFloating/TableOfContentsFloating.module.css) · SHA-256: `d453050ebc5f124bd5f43f7d51d2fbdffc775e242377a26eaa42d5081fbaf266`

```css
.root {
  --link-height: 38px;
  --indicator-size: 10px;
  --indicator-offset: calc((var(--link-height) - var(--indicator-size)) / 2);
  position: relative;
}

.link {
  display: block;
  text-decoration: none;
  color: var(--mantine-color-text);
  line-height: var(--link-height);
  font-size: var(--mantine-font-size-sm);
  height: var(--link-height);
  border-top-right-radius: var(--mantine-radius-sm);
  border-bottom-right-radius: var(--mantine-radius-sm);
  border-left: 2px solid light-dark(var(--mantine-color-gray-2), var(--mantine-color-dark-4));

  @mixin hover {
    background-color: light-dark(var(--mantine-color-gray-0), var(--mantine-color-dark-6));
  }
}

.linkActive {
  font-weight: 500;
  color: light-dark(var(--mantine-color-blue-7), var(--mantine-color-blue-4));
}

.indicator {
  transition: transform 150ms ease;
  border: 2px solid light-dark(var(--mantine-color-blue-7), var(--mantine-color-blue-4));
  background-color: light-dark(var(--mantine-color-white), var(--mantine-color-dark-7));
  height: var(--indicator-size);
  width: var(--indicator-size);
  border-radius: var(--indicator-size);
  position: absolute;
  left: calc(var(--indicator-size) / -2 + 1px);
}
```

