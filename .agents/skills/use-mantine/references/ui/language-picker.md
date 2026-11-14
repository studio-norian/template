# Language picker

Group: Application UI · Category: inputs

[Live preview](https://ui.mantine.dev/component/language-picker/) · [Pinned source](https://github.com/mantinedev/ui.mantine.dev/tree/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/LanguagePicker)

Retrieved: 2026-11-13. Revision: `963b955c5cef4bcc6008d40a0431e46ef771c254`. MIT license: [LICENSE](LICENSE.txt).
Upstream example, not a tested application feature. Read [adaptation workflow](../ui-patterns.md)
before copying. Copy required helper files/styles as well as the main component.

## Integration inputs

- Imported packages: `@mantine/core`, `@tabler/icons-react`, `react`.
- Original source directory: `lib/LanguagePicker/`.
- Source project dependency versions: [manifest](manifest.json). Match the target project, not blindly these versions.

## Preview metadata

```json
{
  "title": "Language picker",
  "category": "inputs",
  "canvas": {
    "center": true,
    "maxWidth": 220
  }
}
```

## LanguagePicker.tsx

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/LanguagePicker/LanguagePicker.tsx) · SHA-256: `3ee9c4ac85ab107ac30689d9c8a43e9e9c9fcbfea8e64600d54a195f549650fe`

```tsx
import { useState } from 'react';
import { IconChevronDown } from '@tabler/icons-react';
import { Group, Image, Menu, UnstyledButton } from '@mantine/core';
import images from './images';
import classes from './LanguagePicker.module.css';

const data = [
  { label: 'English', image: images.english },
  { label: 'German', image: images.german },
  { label: 'Italian', image: images.italian },
  { label: 'French', image: images.french },
  { label: 'Polish', image: images.polish },
];

export function LanguagePicker() {
  const [opened, setOpened] = useState(false);
  const [selected, setSelected] = useState(data[0]);
  const items = data.map((item) => (
    <Menu.Item
      leftSection={<Image src={item.image} width={18} height={18} alt="" />}
      onClick={() => setSelected(item)}
      key={item.label}
    >
      {item.label}
    </Menu.Item>
  ));

  return (
    <Menu
      onOpen={() => setOpened(true)}
      onClose={() => setOpened(false)}
      radius="md"
      width="target"
      withinPortal
    >
      <Menu.Target>
        <UnstyledButton className={classes.control} data-expanded={opened || undefined}>
          <Group gap="xs">
            <Image src={selected.image} w={22} h={22} alt="" />
            <span className={classes.label}>{selected.label}</span>
          </Group>
          <IconChevronDown size={16} className={classes.icon} stroke={1.5} />
        </UnstyledButton>
      </Menu.Target>
      <Menu.Dropdown>{items}</Menu.Dropdown>
    </Menu>
  );
}
```

## images/english.png

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/LanguagePicker/images/english.png) · SHA-256: `abe9ceed67c831b1ac95ad2db3c8b81cf5b98904dc9d49fb22a1832ebbbeb5de`

[Local asset](assets/LanguagePicker/images/english.png)

## images/french.png

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/LanguagePicker/images/french.png) · SHA-256: `bb0faca6e0b02a6931cef6b2e59a5512f5733ef18753c6d2f587c9c507ec425e`

[Local asset](assets/LanguagePicker/images/french.png)

## images/german.png

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/LanguagePicker/images/german.png) · SHA-256: `65fd7c6f02a5c20d196983bffd48778b2a04004a6c6618c49547aeba37f7c802`

[Local asset](assets/LanguagePicker/images/german.png)

## images/index.ts

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/LanguagePicker/images/index.ts) · SHA-256: `718e5d302fa8e14b6bb38a502fc31199bc1ab42a476b7f218991f3c1c07e27d5`

```tsx
import english from './english.png';
import french from './french.png';
import german from './german.png';
import italian from './italian.png';
import polish from './polish.png';

export default {
  english: english.src,
  french: french.src,
  german: german.src,
  italian: italian.src,
  polish: polish.src,
};
```

## images/italian.png

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/LanguagePicker/images/italian.png) · SHA-256: `171ee8ab6bbed585015542b5705e850f9c71a96b3403e2e35d0d1c3c642e851e`

[Local asset](assets/LanguagePicker/images/italian.png)

## images/polish.png

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/LanguagePicker/images/polish.png) · SHA-256: `6e60c806b7d11d1ed05b706ae62dcac1ffbfbaa08b19fc49cd963f1236fe6aa3`

[Local asset](assets/LanguagePicker/images/polish.png)

## LanguagePicker.module.css

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/LanguagePicker/LanguagePicker.module.css) · SHA-256: `2d5b84136a204c534b55bb48133ec1013e9545240d194db41840acc8dc2f5cca`

```css
.control {
  width: 200px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--mantine-spacing-xs) var(--mantine-spacing-md);
  border-radius: var(--mantine-radius-md);
  border: 1px solid light-dark(var(--mantine-color-gray-2), var(--mantine-color-dark-6));
  transition: background-color 150ms ease;
  background-color: light-dark(var(--mantine-color-white), var(--mantine-color-dark-6));

  &[data-expanded] {
    background-color: light-dark(var(--mantine-color-gray-0), var(--mantine-color-dark-5));
  }

  @mixin hover {
    background-color: light-dark(var(--mantine-color-gray-0), var(--mantine-color-dark-5));
  }
}

.label {
  font-weight: 500;
  font-size: var(--mantine-font-size-sm);
}

.icon {
  transition: transform 150ms ease;
  transform: rotate(0deg);

  [data-expanded] & {
    transform: rotate(180deg);
  }
}
```

