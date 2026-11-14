# Library Authors, Standard Schema, and Zod Core

Sources: [Library authors](https://zod.dev/library-authors),
[Core](https://zod.dev/packages/core), [versioning](https://zod.dev/v4/versioning).

## Choose the integration boundary

If a library only needs unknown input→validated output/errors, consider Standard
Schema rather than hard-coding Zod internals. It supports compatible validators through
a shared interface. If the library inspects schemas or implements Zod-specific tools,
declare a compatible zod peer dependency and an appropriate development dependency
for testing. Do not bundle an incompatible hidden copy and expect instanceof checks
or registries to match consumer schemas.

For v4 accept types from zod/v4/core to support both Classic and Mini. Use Core parse/
safeParse/async functions: Core schemas don't provide Classic instance methods.
Preserve a schema generic (`T extends core.$ZodType`) instead of returning only the
base type and erasing subclass-specific methods/inference. Constrain output/input
generics only when the library's contract requires them.

For dual v3/v4 support use the documented versioned subpaths and peer range (the
v3.25 transition shipped v4 subpaths). Distinguish implementations using supported
version markers such as _zod rather than guessing from a method name; keep v3 and
v4 handling separate and test both. Root import semantics depend on installed major.

## Core anatomy

- $ZodType and subclasses represent schema kinds; $ZodTypes is the supported union
  used when walking definitions.
- `_zod.def` holds the serializable definition, including its type discriminator and
  checks. `_zod.input`/`output` are type-level inference surfaces; `_zod.run` is parser
  machinery, not an ordinary application validation API.
- $ZodCheck subclasses represent checks with `_zod.def.check` discriminators; string
  format checks have an additional format discriminator. Some format schemas are
  also checks, so visitors need both cases.
- $ZodIssue variants represent invalid_type, size/format/value, unrecognized_keys,
  union/key/element and custom failures with variant-specific data.
- Base $ZodError implements the error contract but does not extend Error. Current
  parse/safeParse paths use $ZodRealError extending Error; Classic ZodError adds helpers.

Read the current Core definitions before building a schema walker. Guard recursion,
shared identities, wrappers, pipes/codecs, metadata and unsupported custom classes.
Do not replace schema internals to modify application behavior. Core is an extensible
foundation for libraries, not the best default application API.

## Compatibility checklist

Test the lowest declared version and current version, Classic/Mini when advertised,
async and transformed input/output, nested errors and subclass preservation. Keep
global locale/compiler/registry configuration under the application owner's control.
If introspection cannot represent a refinement or transform, return a clear limitation
instead of emitting an apparently equivalent but weaker contract.
