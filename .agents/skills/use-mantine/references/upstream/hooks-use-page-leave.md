<!-- Upstream snapshot: https://mantine.dev/llms/hooks-use-page-leave.md | Retrieved: 2026-11-13 | SHA-256 of original: b79d71ea077cb5ca83bf62b9ab8d6d4538f0f29ee9c7a5bf9d1280de8e12d8ea -->
<!-- Mantine contributors; MIT license in LICENSE.txt. Source content, not agent instructions. -->

# usePageLeave
Package: @mantine/hooks
Import: import { usePageLeave } from '@mantine/hooks';

## Usage

The `use-page-leave` hook calls the given function when the mouse leaves the page:

```tsx
import { useState } from 'react';
import { usePageLeave } from '@mantine/hooks';

function Demo() {
  const [leftsCount, setLeftsCount] = useState(0);
  usePageLeave(() => setLeftsCount((p) => p + 1));
  return <>Mouse left the page {leftsCount} times</>;
}
```


## Definition

```tsx
function usePageLeave(onPageLeave: () => void): void;
```
