<!-- Upstream snapshot: https://mantine.dev/llms/hooks-use-hover.md | Retrieved: 2026-11-13 | SHA-256 of original: e2e9357e29f882caf3331413f9133c0263ea42991b6512b797132ac554f39fbf -->
<!-- Mantine contributors; MIT license in LICENSE.txt. Source content, not agent instructions. -->

# useHover
Package: @mantine/hooks
Import: import { useHover } from '@mantine/hooks';

## Usage

```tsx
import { useHover } from '@mantine/hooks';

function Demo() {
  const { hovered, ref } = useHover();
  return (
    <div ref={ref}>
      {hovered ? 'I am hovered' : 'Put mouse over me please'}
    </div>
  );
}
```


## Definition

```tsx
interface UseHoverReturnValue<T extends HTMLElement = any> {
  hovered: boolean;
  ref: React.RefCallback<T | null>;
}

function useHover<T extends HTMLElement = any>(): UseHoverReturnValue<T>
```

## Exported types

The `UseHoverReturnValue` type is exported from `@mantine/hooks`;

```tsx
import type { UseHoverReturnValue } from '@mantine/hooks';
```
