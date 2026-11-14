<!-- Upstream snapshot: https://mantine.dev/llms/hooks-use-did-update.md | Retrieved: 2026-11-13 | SHA-256 of original: 484c1fb85ac45bd82cca0ab55c92b4d43c81c1dce1d1c9248ddae21943571a6e -->
<!-- Mantine contributors; MIT license in LICENSE.txt. Source content, not agent instructions. -->

# useDidUpdate
Package: @mantine/hooks
Import: import { useDidUpdate } from '@mantine/hooks';

## Usage

The `use-did-update` hook works the same way as `useEffect` but it is not called when the component is mounted:

```tsx
import { useDidUpdate } from '@mantine/hooks';

function Demo() {
  useDidUpdate(
    () => console.log("Will not be called when mounted"),
    [dependency1, dependency2]
  );
}
```

## Definition

```tsx
function useDidUpdate(fn: React.EffectCallback, dependencies?: any[]): void;
```
