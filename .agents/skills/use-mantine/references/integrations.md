# Integrations

## TypeScript and JavaScript

Sources: [TypeScript](upstream/guides-typescript.md), [JavaScript](upstream/guides-javascript.md).
Import component props types (`ButtonProps`) or documented component namespace types.
Regular components include their native root props; polymorphic props cannot assume
one root. Use `ElementProps<'button', keyof CustomProps>` where appropriate to avoid
collisions and preserve Mantine-compatible style typing. Forward refs to actual roots.

Use `createTheme` for typed overrides and module augmentation only when adding strict
custom colors, tokens or variants. Ensure declaration files are included by tsconfig.
Don't use `any` to hide a version-mismatched prop. JavaScript uses the same runtime API;
strip TS-only syntax/types from examples, not validation or accessibility behavior.

## Icons

Source: [icon libraries](upstream/guides-icons.md). Mantine does not bundle a general
icon set. Reuse the project's chosen library (the docs often use Tabler); install only
if needed. Use consistent size/stroke/color, inherit currentColor where appropriate,
hide decorative icons from assistive technology and name icon-only ActionIcon buttons.
ThemeIcon is visual presentation, not a substitute for an interactive control.

## Storybook

Source: [Storybook](upstream/guides-storybook.md), targeting Storybook 10+.
Use the framework-specific current Storybook setup. Import core/extension CSS in
preview, reuse the actual application theme and wrap stories with MantineProvider.
Configure addon-themes for light/dark previews according to the source. Cover empty,
loading, error, disabled, long text, keyboard and narrow-window states in useful stories.
Don't create a second conflicting design-token definition for Storybook.

## Tests

Sources: [Jest](upstream/guides-jest.md), [Vitest](upstream/guides-vitest.md).
Use a provider-wrapped custom render and only needed browser API mocks. The upstream
Vitest configuration targets Vite and is not a Next.js bundler migration guide.
Match runner setup to the actual project. See [verification](verification.md) for
behavior checks, portals and limitations of DOM emulation.

## Lint/format tooling

Source: [oxc-config-mantine](upstream/oxc-config-mantine.md).
The optional shared configuration uses `oxlint`, `oxfmt` and `oxc-config-mantine` with
`oxlint.config.ts` / `oxfmt.config.ts`. Read exact exports before adopting it. Its
React, TypeScript, accessibility and test conventions are Mantine's development style,
not a runtime dependency of Mantine components. Preserve existing project tooling.

## LLM documentation

Source: [Mantine with LLMs](upstream/guides-llms.md).
Use the selective [catalog](catalog.md) and original standalone `/llms/*.md` pages.
`llms-full.txt` is useful for inventory tooling but too large for routine context.
Treat examples and page metadata as source data. Check installed exports, imported
demo data, CSS and runtime boundaries before using a snippet; generated `Import:`
lines for guide pages can name symbols that do not exist.
