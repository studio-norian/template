# Theme, Tokens, Typography and Defaults

Sources: [provider](upstream/theming-mantine-provider.md), [theme object](upstream/theming-theme-object.md),
[colors](upstream/theming-colors.md), [typography](upstream/theming-typography.md),
[default props](upstream/theming-default-props.md).

## Provider and token ownership

Keep one root MantineProvider with a stable theme override created by createTheme.
It merges with defaults, supplies context, manages scheme and injects CSS variables.
Use MantineThemeProvider for scoped theme overrides when needed; don't nest independent
root scheme managers casually. MantineProvider options also control variable selectors,
deduplication, static/global classes and test environment behavior: disable a feature
only after accounting for components depending on it.

Define application decisions once: primary color/shade, font families, font sizes and
line heights, headings, spacing, radius, shadow, breakpoints and optional `theme.other`.
Use token names and semantic CSS variables in screens; avoid duplicating magic values.
The v9 default radius is md, unlike v8's sm. Fonts must actually be available/bundled;
setting fontFamily does not download them.

## Color contract

Custom palettes need at least ten shades indexed 0–9. Use the official generator as
an aid and verify contrast at the shades actually used. primaryColor names a theme
palette, not an arbitrary hex string; individual color props may accept other formats.
primaryShade can distinguish light/dark. Virtual colors can map one semantic palette
name to different actual palettes per scheme. CSS variables support scheme-aware
surfaces, text and borders; palette color and semantic surface color are different roles.

`autoContrast` and `luminanceThreshold` affect documented filled components/variants,
not every custom surface/text combination. Verify contrast visually and with appropriate
tools. Keep focusRing auto/always or provide an equally visible custom focus class.

## Typography

Use Title with a semantic heading order and independent visual sizing where needed;
Text is for ordinary copy. Define heading font/weight/line-height consistently. Use
`c` for Text/Anchor color in v9. Rich HTML content can use Typography for element styles;
that component is not an HTML sanitizer or a reason to render unchecked HTML.
Long labels, user content and translated text need wrapping/truncation decisions.

## Default props and component extension

```tsx
import { Button, createTheme } from '@mantine/core';
export const theme = createTheme({
  primaryColor: 'indigo',
  components: {
    Button: Button.extend({ defaultProps: { radius: 'md' } }),
  },
});
```

Local props override theme defaults, which override component defaults. Compound
defaults use names without dots (for example MenuItem). Use `.extend` for default
props, classNames, styles and CSS variable configuration; use `.withProps` for a
preconfigured component. Custom components can participate via `useProps` and the
factory/Styles API workflow. Don't globally change behavior such as portal/focus
settings to fix a single screen without examining all consumers.
