# Error Customization, Localization, and Rendering

Sources: [Customizing errors](https://zod.dev/error-customization),
[Formatting errors](https://zod.dev/error-formatting),
[4.6 lazy errors](https://zod.dev/blog/zod-4-6).

## Structured errors

Use error.issues, an array of discriminated issue objects with code, path, message
and code-specific details. .errors was removed in v4. Preserve path segments rather
than blindly joining dots when field names can contain dots or symbols. Union errors
can contain branch-specific details; array/record/map errors need appropriate nesting.
Check issue.code before accessing code-specific fields in an error function.

## Customize deliberately

The unified `error` parameter accepts a string or a callback. Return a message/string
object as documented; return undefined to defer to the next map. Use it on schema
construction/checks, per parse, or z.config({ customError }) globally. Current precedence:

1. Check-level error.
2. Schema-level error.
3. Per-parse error.
4. Global customError.
5. Locale fallback.

The old message option is deprecated; required_error/invalid_type_error/errorMap
options were replaced. To distinguish missing values, inspect issue.input in the
appropriate error callback instead of assuming every invalid_type means absence.
Don't use a callback that throws or performs external effects to create messages.

Inputs are excluded from issue output by default. reportInput:true includes them;
only use this when the destination should receive the raw values. Avoid reflecting
passwords/tokens into logs/UI through generic debug messages.

## Locale and timing

Classic loads English by default; Mini does not. Configure a documented locale with
z.config(locale()) or an appropriate imported locale. Import only required locale
modules when bundle size matters; runtime import paths must be supported by the
bundler. Locale configuration is global to the loaded library instance, so avoid
changing it per concurrent request when per-parse messages can express the policy.

Important version distinction: generic docs describe parse-time error customization,
but 4.6 safeParse lazily materializes errors/maps on first result.error access. A
global locale change between parsing and that access can affect messages. Read the
error before changing shared config, or avoid changing shared config for request-local
presentation. Check exact patch behavior for timing-sensitive integrations.

## Formatting choice

| Utility | Output/use |
| --- | --- |
| z.treeifyError(error) | Nested tree with errors/properties/items, suitable for deep structures. |
| z.flattenError(error) | Shallow formErrors/fieldErrors for simple forms. |
| z.prettifyError(error) | Human-readable multiline text for terminal/support output. |
| z.formatError / old .format/.flatten | Deprecated; migrate to the matching current utility. |

Traverse optional tree nodes safely. Root-level issues need form-level UI rather
than being assigned arbitrarily to the first field. If a form resolver already maps
issues, consume its error contract instead of rebuilding it incompatibly. For an API,
return a deliberate serializable error DTO rather than leaking the entire Error object.
