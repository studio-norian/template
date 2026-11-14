<!-- Upstream snapshot: https://mantine.dev/llms/hooks-use-throttled-value.md | Retrieved: 2026-11-13 | SHA-256 of original: 6e62f8482a2dd39e5877c733cf76656a6a106a39bc8694b3f2a7c87ad7159793 -->
<!-- Mantine contributors; MIT license in LICENSE.txt. Source content, not agent instructions. -->

# useThrottledValue
Package: @mantine/hooks
Import: import { useThrottledValue } from '@mantine/hooks';

## Usage

The `useThrottledValue` hook accepts a value and a wait time in milliseconds.
It returns a throttled value that cannot change more than once every `wait` milliseconds.

```tsx
import { Text, TextInput } from '@mantine/core';
import { useThrottledValue } from '@mantine/hooks';

function Demo() {
  const [value, setValue] = useState('');
  const throttledValue = useThrottledValue(value, 1000);

  return (
    <>
      <TextInput placeholder="Search" onChange={(event) => setValue(event.currentTarget.value)} />
      <Text>Throttled value: {throttledValue || '–'}</Text>
    </>
  );
}
```


## Definition

```tsx
function useThrottledValue<T>(value: T, wait: number): T;
```
