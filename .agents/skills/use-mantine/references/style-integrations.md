# Style Integrations

## PostCSS

Source: [preset](upstream/styles-postcss-preset.md). Recommended, not required for core.
`postcss-preset-mantine` provides nesting, mixins and rem/em conversion. Add
`postcss-simple-vars` if using the framework guide's breakpoint variables. Preserve
existing plugins and module format when configuring PostCSS.

Use light/dark mixins for descendants and light-root/dark-root for html/:root; the
compile-time light-dark helper has root limitations. smaller-than/larger-than, hover,
RTL/LTR and other documented mixins need the preset actually running. autoRem is
optional and has exceptions (media query values, calc/var/clamp/url, content/colors).
Don't assume a CSS snippet with `@mixin` is valid native CSS.

## Sass

Source: [Sass](upstream/styles-sass.md). Install the compiler only if chosen. Use
Mantine CSS variables and CSS Modules naming with supported framework setup. Sass
functions/mixins and Mantine PostCSS functions are distinct stages; check compilation
order and escaping for conflicting functions. Do not assume all PostCSS demos can
be pasted into Sass unchanged.

## Emotion

Source: [Emotion](upstream/styles-emotion.md). Modern Mantine no longer uses Emotion
as its default styling engine. Optional `@mantine/emotion` restores supported
createStyles/sx behavior with its provider/transform/type setup, not the old v6 API
verbatim. For Next App Router follow Emotion's SSR registration requirements and the
specific source section. Runtime style injection has cost and additional dependencies;
CSS Modules are the recommended baseline for this new starter.

## Vanilla Extract

Source: [Vanilla Extract](upstream/styles-vanilla-extract.md). Configure the actual
Next-compatible compiler plugin, then `@mantine/vanilla-extract` as required. Use
`themeToVars` to reference Mantine's already-defined variables, rather than generating
a competing Mantine theme with Vanilla Extract createTheme. Its *.css.ts styles can
use typed variables and scheme selectors; Mantine PostCSS mixins are not available
inside TS style objects. Validate build and generated CSS in static export.

## StyleX

Source: [StyleX](upstream/styles-stylex.md). It compiles typed JS styles to atomic CSS.
Apply `stylex.props` to root props and use classNames for inner selectors; `attributes`
does not reliably preserve StyleX classes. Its specificity differs from ordinary
CSS Modules. The consulted setup is Vite-specific: do not add that plugin/config to
Next.js. Check current StyleX Next/compiler support before choosing it here. Tests
also need compilation; stylex.create is not a runtime implementation.

Choose one primary styling approach consistent with the existing app. All alternatives
remain documented here for requested integrations, not as dependencies to install
together. Any new integration must work with provider tokens, portals, scheme changes,
type checking and the actual static build.
