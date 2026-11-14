# Mantine, Translation and Desktop Integration

Sources: [React overview](https://lucide.dev/guide/react/),
[accessibility](https://lucide.dev/guide/react/advanced/accessibility).
This guide's Mantine/Next/Tauri advice is project integration synthesis; load those
skills for their actual APIs when implementing them.

Mantine owns control styling, spacing and focus behavior. Lucide supplies glyphs.
Use icons in supported leftSection/rightSection slots or ActionIcon children, sized
to the surrounding typography. Replace Tabler imports in gallery examples with actual
Lucide exports; names and prop conventions are not necessarily one-to-one.

```tsx
import { ActionIcon } from '@mantine/core';
import { Settings } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export function SettingsAction({ onOpen }: { onOpen: () => void }) {
  const { t } = useTranslation('common');
  return <ActionIcon aria-label={t('openSettings')} onClick={onOpen}>
    <Settings size={18} aria-hidden="true" />
  </ActionIcon>;
}
```

Requires installed libraries, initialized translation/Mantine providers and the
openSettings key. Add a client boundary in the actual Next interactive module.
The caller must implement the real open behavior. Do not add @mantine/form or a
second icon library for this composition.

## Rendering and state

Static Lucide SVG markup does not require a native API. Keep static icons deterministic
across prerender/hydration; place event-driven behavior in client components. Do not
mark an entire otherwise-static tree client-only merely to render a glyph, without
checking the installed package's framework compatibility.

Use currentColor and Mantine tokens for light/dark/disabled states. In tight groups,
preserve target area and prevent SVG shrink. For async Query mutations, connect pending
and disabled UI to the actual operation; an animated icon is not state management.

Tauri WebView uses the same SVG rendering principles. Ensure bundled chunks/assets
for dynamic/custom icons are reachable offline. Don't load product icons from remote
URLs when the desktop package needs to work without a network. Test native window
scaling and platform font/layout differences for alignment-sensitive controls.
