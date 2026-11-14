<!-- Upstream snapshot: https://mantine.dev/llms/core-visually-hidden.md | Retrieved: 2026-11-13 | SHA-256 of original: 3d84d032a74208183d68b77f3587742fe5c36efcbaf3a8b834a7ab4ee40e9a46 -->
<!-- Mantine contributors; MIT license in LICENSE.txt. Source content, not agent instructions. -->

# VisuallyHidden
Package: @mantine/core
Import: import { VisuallyHidden } from '@mantine/core';
Description: Hide element visually but keep it accessible for screen readers

## Usage

`VisuallyHidden` is a utility component that hides content visually but leaves it available to screen readers.

For example, it can be used with [ActionIcon](https://mantine.dev/llms/core-action-icon.md) component:

```tsx
import { HeartIcon } from '@phosphor-icons/react';
import { ActionIcon, VisuallyHidden } from '@mantine/core';

function Demo() {
  return (
    <ActionIcon>
      <HeartIcon />
      <VisuallyHidden>Like post</VisuallyHidden>
    </ActionIcon>
  );
}
```


#### Props

**VisuallyHidden props**

| Prop | Type | Default | Description |
|------|------|---------|-------------|