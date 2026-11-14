# Slider with icon thumb

Group: Application UI · Category: sliders

[Live preview](https://ui.mantine.dev/component/slider-icon/) · [Pinned source](https://github.com/mantinedev/ui.mantine.dev/tree/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/SliderIcon)

Retrieved: 2026-11-13. Revision: `963b955c5cef4bcc6008d40a0431e46ef771c254`. MIT license: [LICENSE](LICENSE.txt).
Upstream example, not a tested application feature. Read [adaptation workflow](../ui-patterns.md)
before copying. Copy required helper files/styles as well as the main component.

## Integration inputs

- Imported packages: `@mantine/core`, `@tabler/icons-react`.
- Original source directory: `lib/SliderIcon/`.
- Source project dependency versions: [manifest](manifest.json). Match the target project, not blindly these versions.

## Preview metadata

```json
{
  "title": "Slider with icon thumb",
  "category": "sliders",
  "canvas": {
    "center": true,
    "maxWidth": 420
  }
}
```

## SliderIcon.tsx

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/SliderIcon/SliderIcon.tsx) · SHA-256: `6c526d5933fbbc163035996a3935b49edb99cd3547a16412e242c5a2c2d72d14`

```tsx
import { IconHeart, IconHeartBroken } from '@tabler/icons-react';
import { RangeSlider, Slider } from '@mantine/core';

const styles = { thumb: { borderWidth: 2, height: 26, width: 26, padding: 3 } };

export function SliderIcon() {
  return (
    <>
      <Slider
        thumbChildren={<IconHeart size={16} stroke={1.5} />}
        color="red"
        label={null}
        defaultValue={40}
        styles={styles}
        thumbLabel="Slider with heart icon"
      />

      <RangeSlider
        mt="xl"
        styles={styles}
        color="red"
        label={null}
        defaultValue={[20, 60]}
        thumbChildren={[
          <IconHeart size={16} stroke={1.5} key="1" />,
          <IconHeartBroken size={16} stroke={1.5} key="2" />,
        ]}
        thumbFromLabel="Minimum range slider"
        thumbToLabel="Maximum range slider"
      />
    </>
  );
}
```

