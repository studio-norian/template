<!-- Upstream snapshot: https://mantine.dev/llms/hooks-use-text-selection.md | Retrieved: 2026-11-13 | SHA-256 of original: d829e57a8052c7540e0b8cd85522bad87ee170dfa6f4997d32a6903adc8c083e -->
<!-- Mantine contributors; MIT license in LICENSE.txt. Source content, not agent instructions. -->

# useTextSelection
Package: @mantine/hooks
Import: import { useTextSelection } from '@mantine/hooks';

## Usage

The `use-text-selection` hook returns the current text selection:

```tsx
import { useTextSelection } from '@mantine/hooks';

function Demo() {
  const selection = useTextSelection();
  return (
    <>
      <div>Select some text here or anywhere on the page and it will be displayed below</div>
      <div>Selected text: {selection?.toString()}</div>
    </>
  );
}
```


## Definition

```tsx
function useTextSelection(): Selection | null;
```
