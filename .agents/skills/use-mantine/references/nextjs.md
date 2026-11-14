# Next.js and Static Tauri Integration

Source: [official Next.js guide](upstream/guides-next.md).
Load `use-nextjs` and installed Next.js documentation before editing framework code.
Load `use-tauri2` for IPC, capabilities, asset access or native deployment changes.

## App Router setup

Import core CSS, then installed extension CSS, then application overrides at the root.
Place `ColorSchemeScript` in the head and spread `mantineHtmlProps` on html. Match the
script/provider `defaultColorScheme` (for example, both `auto`). Keep metadata exports
in a server-compatible layout; use a client provider module for themes containing
functions, locale imports, extension stores and interactive setup.

Conceptual root layout after installing core/hooks:

```tsx
import '@mantine/core/styles.css';
import { ColorSchemeScript, mantineHtmlProps } from '@mantine/core';
import { Providers } from './providers';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" {...mantineHtmlProps}>
      <head><ColorSchemeScript defaultColorScheme="auto" /></head>
      <body><Providers>{children}</Providers></body>
    </html>
  );
}
```

Matching `app/providers.tsx`:

```tsx
'use client';
import { MantineProvider, createTheme } from '@mantine/core';

const theme = createTheme({ primaryColor: 'indigo', defaultRadius: 'md' });
export function Providers({ children }: { children: React.ReactNode }) {
  return <MantineProvider theme={theme} defaultColorScheme="auto">{children}</MantineProvider>;
}
```

These are integration patterns, not instructions to overwrite existing layout metadata,
fonts, stylesheet order or providers. Use the project's chosen language and design tokens.

## Client boundaries

Mantine package entry points carry `'use client'`. A Server Component can render those
client components, but cannot execute their hooks or pass arbitrary event functions
across the server/client boundary. Add a client boundary for local state, handlers,
render functions and providers with function-valued configuration.

Compound access such as `Popover.Target` in a Server Component can fail. Put that
composition in a Client Component or use named exports such as `PopoverTarget` and
`PopoverDropdown` when appropriate. A target must still be a valid ref-capable child;
the source's shorthand string targets illustrate boundary syntax, not valid UI targets.

`Button component={Link} href="..."` integrates Next Link. Verify typed-route/generic
link needs against polymorphic guidance. Don't nest a button inside an anchor/button.
The guide suggests `experimental.optimizePackageImports`; check the installed Next
version's docs/defaults before adding or changing that optional configuration.

## Hydration and deployment

Static export still prerenders and hydrates. `'use client'` does not make module scope
safe for `window`, storage or native calls. Keep first markup deterministic; use CSS
for responsive/scheme display and effects for browser measurements. Import dayjs
locales in a client module used by both prerender/client rendering.

Use local state/native commands or an existing remote service for submissions; do
not introduce runtime Next API routes or Server Actions in this static application.
Use existing static image configuration for Next Image; Mantine Image does not provide
an image optimization server. Test extension asset/language/font loading offline if
the desktop feature must work offline. Validate actual configured CSP behavior when
adding inline scheme/provider scripts or dynamic assets.

## Pages Router reference

For a Pages Router project, global CSS and MantineProvider belong in `_app.tsx`;
ColorSchemeScript and mantineHtmlProps belong in `_document.tsx`. Mixed-router apps
need each root configured. This starter uses App Router; don't create Pages Router
files solely because the upstream guide includes both.
