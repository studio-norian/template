# Other Styling Topics: Custom Components and Helpers

Sources: [controlled/uncontrolled](upstream/guides-controlled-vs-uncontrolled.md),
[custom components](upstream/guides-custom-components.md),
[polymorphism](upstream/guides-polymorphic.md), [functions](upstream/guides-functions-reference.md).

## State ownership

Controlled components receive value/onChange from an owner; defaultValue seeds internal
state and does not continuously follow new props. Don't switch modes mid-lifecycle.
Use useUncontrolled for reusable components supporting both, with a meaningful final
fallback. Boolean checked/defaultChecked contracts differ from text value/defaultValue.
Forward handlers/ref/name/disabled/error/accessibility props intentionally.

## Start with composition

Compose existing primitives for domain components. A complete Mantine-style factory
is useful only when the component needs theme defaults, Styles API and extension
support. In that case:

1. Define props, root ref, variant, selector and CSS-variable types in Factory.
2. Use factory (or the documented polymorphic factory) to expose extend/withProps.
3. Merge component/theme/local props with useProps.
4. Use Box as a root and forward remaining supported native/style props.
5. Use useStyles/getStyles for each named slot and createVarsResolver where needed.
6. Document controlled behavior, keyboard/focus contract and all supported selectors.

Don't spread custom non-DOM fields indiscriminately. Preserve callers' classNames,
styles, attributes and refs when wrapping. A tooltip/popover target needs its ref and
events on the real element; a fragment or arbitrary string is not a valid target.

## Polymorphism

The component prop changes the root element and its type contract. Use semantic
anchors for navigation and buttons for actions, including type="button" inside forms.
For generic/typed routing components, use the source's renderRoot strategy when the
component prop cannot infer the right type. A custom renderRoot must spread supplied
props/ref so focus, class names and events still work. Avoid nested interactive roots.

## Utility inventory

The functions reference includes clamp, lowerFirst, upperFirst, randomId, range,
shallowEqual from hooks; keys, deepMerge, filterProps, isElement, isNumberLike,
camelToKebabCase, getDefaultZIndex, closeOnEscape, noop and findClosestNumber from core;
date conversion and ref helpers are also documented there. Read exact exports/types.
deepMerge replaces arrays; it is not a domain-specific merge policy. randomId is not
a stable prerender identifier—use useId for SSR-consistent accessibility associations.
isNumberLike recognizes CSS-like values and is not validation for a business number.
