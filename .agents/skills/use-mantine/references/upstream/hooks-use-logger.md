<!-- Upstream snapshot: https://mantine.dev/llms/hooks-use-logger.md | Retrieved: 2026-11-13 | SHA-256 of original: 21621ec1d99ee56c06e6bfc5c9dbbfddd087e7cc08cc3f4fd28ee5c832263430 -->
<!-- Mantine contributors; MIT license in LICENSE.txt. Source content, not agent instructions. -->

# useLogger
Package: @mantine/hooks
Import: import { useLogger } from '@mantine/hooks';

## Usage

The `use-logger` hook logs given values to the console each time the component renders.
Open DevTools to see state changes in the console:

```tsx
import { useState } from 'react';
import { useLogger } from '@mantine/hooks';
import { Button } from '@mantine/core';

function Demo() {
  const [count, setCount] = useState(0);
  useLogger('Demo', [{ count, hello: 'world' }]);
  return <Button onClick={() => setCount((c) => c + 1)}>Update state ({count})</Button>;
}
```


## Definition

```tsx
function useLogger(componentName: string, props: any[]): any;
```
