# Checkbox with image

Group: Application UI · Category: inputs

[Live preview](https://ui.mantine.dev/component/image-checkboxes/) · [Pinned source](https://github.com/mantinedev/ui.mantine.dev/tree/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/ImageCheckboxes)

Retrieved: 2026-11-13. Revision: `963b955c5cef4bcc6008d40a0431e46ef771c254`. MIT license: [LICENSE](LICENSE.txt).
Upstream example, not a tested application feature. Read [adaptation workflow](../ui-patterns.md)
before copying. Copy required helper files/styles as well as the main component.

## Integration inputs

- Imported packages: `@mantine/core`, `@mantine/hooks`.
- Original source directory: `lib/ImageCheckboxes/`.
- Source project dependency versions: [manifest](manifest.json). Match the target project, not blindly these versions.

## Preview metadata

```json
{
  "title": "Checkbox with image",
  "category": "inputs",
  "canvas": {
    "center": true,
    "maxWidth": 1080
  }
}
```

## ImageCheckboxes.tsx

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/ImageCheckboxes/ImageCheckboxes.tsx) · SHA-256: `172177fc4fa090bada929f155b1c9f9a710367479d81a38a2265564d1f714906`

```tsx
import { Checkbox, ElementProps, Image, SimpleGrid, Text, UnstyledButton } from '@mantine/core';
import { useUncontrolled } from '@mantine/hooks';
import icons from './icons';
import classes from './ImageCheckboxes.module.css';

interface ImageCheckboxProps {
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
  title: string;
  description: string;
  image: string;
}

export function ImageCheckbox({
  checked,
  defaultChecked,
  onChange,
  title,
  description,
  className,
  image,
  ...others
}: ImageCheckboxProps & ElementProps<'div', keyof ImageCheckboxProps>) {
  const [value, handleChange] = useUncontrolled({
    value: checked,
    defaultValue: defaultChecked,
    finalValue: false,
    onChange,
  });

  return (
    <UnstyledButton
      {...others}
      onClick={() => handleChange(!value)}
      data-checked={value || undefined}
      className={classes.button}
      component="div"
    >
      <Image src={image} alt={title} w={40} h={40} />

      <div className={classes.body}>
        <Text c="dimmed" size="xs" lh={1} mb={5}>
          {description}
        </Text>
        <Text fw={500} size="sm" lh={1}>
          {title}
        </Text>
      </div>

      <Checkbox
        checked={value}
        onChange={() => {}}
        tabIndex={-1}
        styles={{ input: { cursor: 'pointer' } }}
        aria-label={title}
      />
    </UnstyledButton>
  );
}

const mockdata = [
  { description: 'Sun and sea', title: 'Beach vacation', image: icons.sea },
  { description: 'Sightseeing', title: 'City trips', image: icons.city },
  { description: 'Mountains', title: 'Hiking vacation', image: icons.mountain },
  { description: 'Snow and ice', title: 'Winter vacation', image: icons.winter },
];

export function ImageCheckboxes() {
  const items = mockdata.map((item) => <ImageCheckbox {...item} key={item.title} />);
  return <SimpleGrid cols={{ base: 1, sm: 2, md: 4 }}>{items}</SimpleGrid>;
}
```

## icons/city.png

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/ImageCheckboxes/icons/city.png) · SHA-256: `0c18a3104d188dd66f1d0bb5cc9e21322d4af2f5dda1a72465e7f7f5e6a096a9`

[Local asset](assets/ImageCheckboxes/icons/city.png)

## icons/index.ts

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/ImageCheckboxes/icons/index.ts) · SHA-256: `a747753e203a99f0b43a37c963ee78e12bd3c5ddf282f9e8ebf8bca176268fb4`

```tsx
import city from './city.png';
import mountain from './mountain.png';
import sea from './sea.png';
import winter from './winter.png';

export default {
  city: city.src,
  mountain: mountain.src,
  sea: sea.src,
  winter: winter.src,
};
```

## icons/mountain.png

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/ImageCheckboxes/icons/mountain.png) · SHA-256: `8205a32924a84062b998a12b1bf86259ccdcccdf22a9150f94a0bc929849bbec`

[Local asset](assets/ImageCheckboxes/icons/mountain.png)

## icons/sea.png

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/ImageCheckboxes/icons/sea.png) · SHA-256: `242455f130f10d0256d3775150142779a155b71a1b4a6dfb8f611997ff07340e`

[Local asset](assets/ImageCheckboxes/icons/sea.png)

## icons/winter.png

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/ImageCheckboxes/icons/winter.png) · SHA-256: `ff8a9cd2f51c32fc06d11e08ae00720fe4fb27b9ef4390f23c375ee1a0a18f65`

[Local asset](assets/ImageCheckboxes/icons/winter.png)

## ImageCheckboxes.module.css

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/ImageCheckboxes/ImageCheckboxes.module.css) · SHA-256: `67a13cab2d2a20cc1ba538007062ce40d5258bceb8defc937264e1210061fec0`

```css
.button {
  display: flex;
  align-items: center;
  width: 100%;
  transition:
    background-color 150ms ease,
    border-color 150ms ease;
  border-radius: var(--mantine-radius-sm);
  padding: var(--mantine-spacing-sm);
  border: 1px solid light-dark(var(--mantine-color-gray-3), var(--mantine-color-dark-8));
  background-color: light-dark(var(--mantine-color-white), var(--mantine-color-dark-8));

  &[data-checked] {
    border-color: var(--mantine-color-blue-filled);
    background-color: var(--mantine-color-blue-light);
  }
}

.body {
  flex: 1;
  margin-left: var(--mantine-spacing-md);
}
```

