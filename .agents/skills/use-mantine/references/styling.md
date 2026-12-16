# Styling Contracts

Sources: [overview](upstream/styles-styles-overview.md), [Mantine styles](upstream/styles-mantine-styles.md),
[CSS files](upstream/styles-css-files-list.md), [modules](upstream/styles-css-modules.md),
[Styles API](upstream/styles-styles-api.md), [style props](upstream/styles-style-props.md),
[style](upstream/styles-style.md), [data attributes](upstream/styles-data-attributes.md),
[variants/sizes](upstream/styles-variants-sizes.md), [variables](upstream/styles-css-variables.md),
[variable list](upstream/styles-css-variables-list.md), [global styles](upstream/styles-global-styles.md),
[units](upstream/styles-rem.md), [color functions](upstream/styles-color-functions.md),
[headless](upstream/styles-unstyled.md).

## Choose the smallest styling mechanism

Project constraint: the [design-system rule](../../../rules/design-system.md)
prohibits inline `style` props and inline style/class maps; component-specific
custom style values go in imported `*.style.ts` or `*.style.module.css` modules.

| Need | Mechanism |
| --- | --- |
| Common size/spacing/color on one element | Mantine token props such as p, gap, w, maw, c, bg. |
| Reusable styling, hover/focus/disabled, queries | `*.style.module.css` with imported class maps (`className`/`classNames`). |
| Truly dynamic root values | Imported style object/CSS-variable map from `*.style.ts`. |
| Component internal element | Styles API selector from an imported `.style` module. |
| Component-specific token adjustment | Documented CSS variable in an imported `.style` module or theme extension. |
| Application-wide default | theme.components using component.extend. |
| Fully custom visual design | unstyled or HeadlessMantineProvider with all required styles supplied. |

Import core CSS once, followed by used extension CSS and deliberate app overrides.
For layer-based imports use the documented `styles.layer.css`/layer order consistently;
don't mix duplicate full stylesheets or assume ordinary stylesheet order beats layers.
Per-component imports require dependencies from the CSS file list; full package CSS
is the simpler baseline. Missing shared styles can break components even if their
individual CSS file is present.

## Styles API

Each component page lists exact selectors, static classes, CSS variables and state
data attributes. Use those names; don't guess them from component names. className
targets the root; classNames maps internal selectors. `styles` applies inline styles
and cannot represent nested pseudo-selectors/media queries like old Emotion styles.
Use CSS classes for those rules. `attributes` attaches supported attributes to inner
elements; it is not a general replacement for classNames (especially with StyleX).

State styling should use documented data attributes such as data-disabled, data-active
or data-variant. Account for native disabled and data-disabled visual behavior; a
styled non-native link still needs correct interaction semantics. Avoid undocumented
nth-child/DOM chains that break on library upgrades.

Variants/sizes can be extended with theme configuration and selectors. Defining a
custom prop value does not automatically generate its visual CSS. Extend TS types if
necessary and test every relevant scheme/state. CSS variables are often preferable
to overriding several internal properties independently.

## Units and color helpers

Use rem for scalable dimensions, em for media queries and documented conversion
helpers when composing values. Preserve user font scaling; don't hardcode root font
size to make a screenshot match. `theme.scale` affects Mantine's rem conversion path.
The color-functions page covers parsing/resolution, rgba/alpha, lighten/darken and
contrast-related helpers: check argument/result types and avoid confusing JS helpers
with PostCSS compile-time functions.

Global styles include base typography/box sizing and utility classes. Headless/unstyled
modes remove visual defaults, not the need for accessible structure, focus indication,
positioning and functional scroll/overlay styles. Prefer normal components unless a
deliberate design requirement justifies owning all those details.
