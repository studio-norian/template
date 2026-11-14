# Light, Dark and Auto Color Schemes

Sources: [color schemes](upstream/theming-color-schemes.md),
[provider](upstream/theming-mantine-provider.md), [CSS variables](upstream/styles-css-variables.md).

Mantine's scheme is light/dark/auto; arbitrary product themes such as a brand palette
are theme token choices, not additional scheme values. Provider sets
`data-mantine-color-scheme` on html. Its default manager persists the preference in
localStorage. `auto` resolves the system preference to light/dark.

1. Choose a default and match ColorSchemeScript and MantineProvider.
2. Use `useMantineColorScheme` for stored preference and setting/clearing it.
3. Use `useComputedColorScheme` when logic needs resolved light/dark, especially a
   toggle from auto. Don't interpret auto as a third rendered palette.
4. Prefer semantic CSS variables and light/dark CSS selectors/mixins for first-render
   appearance. Avoid rendering different initial markup from localStorage values.
5. Verify reload, system preference changes, explicit selection and clearing preference.

The browser's stored scheme can differ from the server/build default. ColorSchemeScript
avoids an initial flash by setting the attribute before hydration; it doesn't make
arbitrary conditional JSX hydration-safe. `mantineHtmlProps` handles the documented
root attribute integration, not mismatches elsewhere in the tree.

Use `lightHidden`/`darkHidden` or documented CSS selectors for alternate icons where
appropriate. Name the toggle independently of icon appearance. The provider normally
disables transitions during scheme changes; `keepTransitions` is an explicit opt-in.
For a permanently forced scheme use the matching documented force options instead of
fighting a stored user setting with effects.

A custom colorSchemeManager must implement the documented read/write/subscription/
clear lifecycle. Native storage may be asynchronous; don't pass an async getter into
a synchronous contract. Coordinate startup and WebView windows explicitly. Changes
to one JavaScript instance do not magically synchronize every native window.
