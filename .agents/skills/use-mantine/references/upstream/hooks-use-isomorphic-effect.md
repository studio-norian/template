<!-- Upstream snapshot: https://mantine.dev/llms/hooks-use-isomorphic-effect.md | Retrieved: 2026-11-13 | SHA-256 of original: 10fec53277284708253a813f7bad573ee4d0a84b48b1b99698dc47e075836b0f -->
<!-- Mantine contributors; MIT license in LICENSE.txt. Source content, not agent instructions. -->

# useIsomorphicEffect
Package: @mantine/hooks
Import: import { useIsomorphicEffect } from '@mantine/hooks';

## Usage

The `use-isomorphic-effect` hook is a replacement for the `useLayoutEffect` hook that works in both browser and server environments.

```tsx
import { useIsomorphicEffect } from '@mantine/hooks';

function Demo() {
  useIsomorphicEffect(() => {
    document.title = 'title';
  });

  return null;
}
```
