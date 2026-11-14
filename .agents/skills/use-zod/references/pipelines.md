# Transforms, Pipes, Preprocessing, and Fallbacks

Source: [Schema API](https://zod.dev/api?id=pipes),
[release notes](https://zod.dev/v4?id=overwrite).

## Choose by direction and intent

| Operation | Meaning |
| --- | --- |
| .pipe(next) | Parse first schema, then feed output to next schema. |
| .transform(fn) | One-way output conversion after successful parsing. |
| z.transform(fn) | Standalone transform; accepts arbitrary input unless explicitly checked. |
| z.preprocess(fn, schema) | Convert raw input before validating with schema. |
| .overwrite(fn) | Type-preserving normalization stored as a check; retains schema class/introspection. |
| z.codec(input, output, callbacks) | Two-way conversion; see [codecs](codecs.md). |
| .apply(fn) | Pass the schema to a reusable schema helper; see [advanced](advanced.md). |

Transforms may change output types. z.input<typeof S> and z.output<typeof S> describe
the two sides; z.infer describes output. Use the parsed output downstream. A bare
transform returning a cast is not validation. overwrite cannot justify a change in
the output type and should preserve the contract expected by schema introspection.

Transform functions should not throw for expected bad data. Push an issue through
the documented context and return z.NEVER where needed to stop without widening the
inferred result. Async transformations require async parsing. Guard JSON.parse and
other exception-throwing conversions rather than assuming safeParse catches them.

## Undefined and failures are different

- default(value or factory) short-circuits on undefined and returns an output-typed
  fallback without parsing it. A transformed string→number schema needs a numeric
  default; an invalid fallback can bypass normal checks.
- prefault(value or factory) substitutes an input-typed fallback then runs the normal
  parser, including normalization and refinements.
- catch(value or callback) supplies an output fallback after a validation failure;
  the callback can inspect the error. Do not silently repair a corrupt critical
  configuration unless that is the actual application contract.
- optional/nullable/nullish permit values; they do not provide a default for every
  permitted empty representation. '' is neither null nor undefined.

Ordering of wrappers affects output. Test `.default(...).optional()` and nested
object defaults explicitly; v4 can apply defaults inside optional fields. Fallback
factories may run on every relevant parse, so avoid using them for external mutations.

## Runtime side extraction (4.5+)

z.input(schema)/z.output(schema) are runtime functions distinct from the type aliases.
They replace pipes with the selected side recursively, including nested codecs.
Only codecs have fully meaningful inverse sides: extracting the output of a one-way
transform yields that transform, not an inferred runtime validator. Input extraction
of preprocess yields the schema it feeds. Defaults/catch belong to output; prefault
belongs to input, and irrelevant wrapper fallbacks are dropped when extracting sides.
Inspect the linked API before using extracted schemas for independent validation.
