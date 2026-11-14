<!-- Upstream snapshot: https://mantine.dev/llms/hooks-use-force-update.md | Retrieved: 2026-11-13 | SHA-256 of original: 1f8a0d93f6d3a5aaea6573bbcf54dca21afbf6511c17b677ba0efd2a413793e1 -->
<!-- Mantine contributors; MIT license in LICENSE.txt. Source content, not agent instructions. -->

# useForceUpdate
Package: @mantine/hooks
Import: import { useForceUpdate } from '@mantine/hooks';

## Usage

The `use-force-update` hook returns a function that, when called, rerenders the component:

```tsx
import { Button, Text, Group } from '@mantine/core';
import { useForceUpdate, randomId } from '@mantine/hooks';

function Demo() {
  const forceUpdate = useForceUpdate();

  return (
    <Group justify="center">
      <Text>{randomId()}</Text>
      <Button onClick={forceUpdate}>Force update</Button>
    </Group>
  );
}
```


## Definition

```tsx
function useForceUpdate(): () => void;
```
