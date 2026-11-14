# Zod Mini

Source: [Mini](https://zod.dev/packages/mini),
[API Mini tabs](https://zod.dev/api).

Mini is a functional tree-shakable API built on the same Core as Classic. Choose it
when measured client bundle savings justify less fluent ergonomics. Backend-only
validation or a desktop bundle may not benefit enough to justify migration. The
standalone @zod/mini distribution tracks versions from 4.5; inspect exports/peers.

```ts
import * as z from 'zod/mini'

const Name = z.string().check(z.minLength(1), z.maxLength(80))
const Profile = z.object({ name: Name, active: z.optional(z.boolean()) })
const result = z.safeParse(Profile, input)
```

This fragment assumes unknown input supplied by the caller. Use z.optional(schema),
z.nullable(schema), z.array(schema), z.pipe and functional object utilities instead
of assuming all Classic chain methods exist. Checks include minLength/maxLength,
minimum/maximum, minSize/maxSize, regex, formats, transforms/overwrite and refinements
as documented. Check their exact names before translating a chain mechanically.

ZodMiniType retains parse/safeParse and async variants, check, register, brand and
clone plus the currently documented shared utilities. .check accepts check instances
or supported callbacks; a Classic refine callback and a low-level check payload are
not interchangeable. Core-compatible libraries should accept either variant.

## Locale and recursion

Mini does not load an English locale by default; configure an imported locale only
when useful. Without one, generic messages are expected. Use the same error formatting
functions and structured issues, with installed export paths.

For cyclic input support in the current API register the memoizer before defining
schemas: `z.config({ memoizer: z.memoizer() })`. Classic configures this automatically.
This supports cyclic parsing, not cyclic JSON serialization; see [collections](collections.md).

## Migration verification

1. Compare actual production bundle output and behavior before/after the change.
2. Translate fluent wrappers/checks to the documented Mini equivalents.
3. Verify integrations accept Core schemas instead of requiring Classic-only methods.
4. Exercise locale, defaults, transforms, recursive structures and nested error paths.
5. Check that imported locale/compiler helpers do not erase the intended size saving.

Do not claim all Mini errors fail instanceof Error: base Core $ZodError does not
extend Error, but current parse paths use $ZodRealError, which does. Inspect the actual
error class/version or use a result discriminant and issues instead of a blanket assumption.
