<!-- Upstream snapshot: https://mantine.dev/llms/hooks-use-viewport-size.md | Retrieved: 2026-11-13 | SHA-256 of original: 7a611e2e0e9ae9816278594e2a0c40f1128e6a540a2916cd92c82194f997aeb1 -->
<!-- Mantine contributors; MIT license in LICENSE.txt. Source content, not agent instructions. -->

# useViewportSize
Package: @mantine/hooks
Import: import { useViewportSize } from '@mantine/hooks';

## Usage

The `use-viewport-size` hook returns the current viewport's `width` and `height`. It subscribes to `resize` and `orientationchange` events.
During SSR, the hook will return `{ width: 0, height: 0 }`:

```tsx
import { useViewportSize } from '@mantine/hooks';

function Demo() {
  const { height, width } = useViewportSize();
  return <>Width: {width}, height: {height}</>;
}
```


## Definition

```tsx
function useViewportSize(): {
  height: number;
  width: number;
};
```
