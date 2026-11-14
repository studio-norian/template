<!-- Upstream snapshot: https://mantine.dev/llms/hooks-use-mounted.md | Retrieved: 2026-11-13 | SHA-256 of original: 95bddd76741a351bf3d6283b4bbcaff2ad197146fee08fb151d6a5f5822b4ccf -->
<!-- Mantine contributors; MIT license in LICENSE.txt. Source content, not agent instructions. -->

# useMounted
Package: @mantine/hooks
Import: import { useMounted } from '@mantine/hooks';

## Usage

The `useMounted` hook returns `true` if the component is mounted and `false` if it's not.

```tsx
import { useMounted } from '@mantine/hooks';

function Demo() {
  const mounted = useMounted();
  return (
    <div>
      {mounted ? 'Component is mounted' : 'Component is not mounted'}
    </div>
  );
}
```

## Definition

```tsx
function useMounted(): boolean;
```
