# Autocomplete async data

Group: Application UI · Category: inputs

[Live preview](https://ui.mantine.dev/component/autocomplete-loading/) · [Pinned source](https://github.com/mantinedev/ui.mantine.dev/tree/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/AutocompleteLoading)

Retrieved: 2026-11-13. Revision: `963b955c5cef4bcc6008d40a0431e46ef771c254`. MIT license: [LICENSE](LICENSE.txt).
Upstream example, not a tested application feature. Read [adaptation workflow](../ui-patterns.md)
before copying. Copy required helper files/styles as well as the main component.

## Integration inputs

- Imported packages: `@mantine/core`, `react`.
- Original source directory: `lib/AutocompleteLoading/`.
- Source project dependency versions: [manifest](manifest.json). Match the target project, not blindly these versions.

## Preview metadata

```json
{
  "title": "Autocomplete async data",
  "category": "inputs",
  "canvas": {
    "center": true,
    "maxWidth": 420
  }
}
```

## AutocompleteLoading.tsx

[Original file](https://raw.githubusercontent.com/mantinedev/ui.mantine.dev/963b955c5cef4bcc6008d40a0431e46ef771c254/lib/AutocompleteLoading/AutocompleteLoading.tsx) · SHA-256: `0071d0a5618a25c20688c1d1f448d3e49e28c127e3c38d78ee3119c22454e13a`

```tsx
import { useRef, useState } from 'react';
import { Autocomplete, Loader } from '@mantine/core';

export function AutocompleteLoading() {
  const timeoutRef = useRef<number>(-1);
  const [value, setValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<string[]>([]);

  const handleChange = (val: string) => {
    window.clearTimeout(timeoutRef.current);
    setValue(val);
    setData([]);

    if (val.trim().length === 0 || val.includes('@')) {
      setLoading(false);
    } else {
      setLoading(true);
      timeoutRef.current = window.setTimeout(() => {
        setLoading(false);
        setData(['gmail.com', 'outlook.com', 'yahoo.com'].map((provider) => `${val}@${provider}`));
      }, 1000);
    }
  };
  return (
    <Autocomplete
      value={value}
      data={data}
      onChange={handleChange}
      rightSection={loading ? <Loader size={16} /> : null}
      label="Async Autocomplete data"
      placeholder="Your email"
    />
  );
}
```

