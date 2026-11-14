# Custom, Lab and Combined Icons

Sources: [Lucide Lab](https://lucide.dev/guide/react/advanced/with-lucide-lab),
[combining icons](https://lucide.dev/guide/react/advanced/combining-icons),
[icon design](https://lucide.dev/contribute/icon-design-guide).

Use a standard catalog icon first when it represents the required meaning. Lab icons
are experimental/additional assets and require their documented package/API; don't
assume they are named exports from lucide-react. Inspect current Lab compatibility,
license and node format before copying an example into the app.

Lucide's generic Icon/createLucideIcon APIs can render supported icon-node data.
Read the installed IconNode declaration and official example for tuple/attribute
shape; do not guess a structure or cast arbitrary JSON to it. Keep static SVG node
data local and review custom geometry in the standard viewBox/stroke conventions.
Type generation is not sanitization of externally supplied SVG attributes or URLs.

## Composition

For an overlaid badge, ensure placement/scale/clipping remain legible at the actual
small control size. Use one semantic owner and avoid duplicate accessible images
for the base and badge. Preserve currentColor and shared stroke rhythm. If combining
paths into one SVG, ensure unique node keys and valid SVG markup.

Avoid decorative complexity that makes a familiar action ambiguous. A composite
“file + status” still needs a readable status label where the state matters. Prefer
separate adjacent status text when the overlay becomes too small to understand.

Custom brand assets are outside the normal Lucide v1 catalog. Use an approved official
asset and follow its license/brand guidance rather than tracing a removed brand icon.
Do not add another icon dependency solely because an upstream example suggests one;
follow project dependency decisions.
