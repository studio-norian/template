# Parsing, Boolean Validation, and Inference

Sources: [Basic usage](https://zod.dev/basics),
[4.6 validate](https://zod.dev/blog/zod-4-6#validate).

## Boundary pattern

```ts
import * as z from 'zod'

const Settings = z.object({
  name: z.string().trim().min(1),
  retries: z.int().min(0).max(5).default(2),
})
type SettingsInput = z.input<typeof Settings>
type SettingsOutput = z.output<typeof Settings>

export function readSettings(input: unknown) {
  const result = Settings.safeParse(input)
  if (!result.success) return { ok: false as const, issues: result.error.issues }
  return { ok: true as const, data: result.data }
}
```

This v4 example deliberately strips extra keys, trims names and defaults missing
retries. Choose strictObject if unknown fields should fail. The consumer must use
data, not the original input. z.infer equals output; input can differ because of
coercion, transforms, defaults and codecs. Types alone do not validate runtime data.

| API | Result |
| --- | --- |
| schema.parse(unknown) | Parsed output, or throws ZodError for validation failure. |
| schema.safeParse(unknown) | Discriminated success/data or failure/error result. |
| parseAsync / safeParseAsync | Promise result; required for async refinements/transforms. |
| z.decode / z.encode | Typed direction-aware codec operations; see [codecs](codecs.md). |
| schema.validate / z.validate | 4.6 boolean input validation; no parsed output/issues. |

Safe parsing does not swallow arbitrary exceptions thrown by callbacks. Handle
transport/JSON decoding exceptions separately from schema validation. Await async
results; a Promise is truthy and must not be treated as a validation boolean.

Parsing normally constructs validated/cloned data; transforms can replace values.
Do not assume every schema deep-clones: instanceof preserves identity/prototype,
and unknown/custom/transform behavior depends on the schema. Readonly applies freezing
to its result, not a general deep-clone/deep-freeze policy.

## Boolean validation (4.6+)

Use validate/validateAsync when only validity is needed. Synchronous validate can act
as a type guard for the schema's input, not its normalized output. For a string-to-
number transform, a true result does not turn the original string into a number.
Use parse when defaults, stripping or transformed output must be consumed. The boolean
path short-circuits without allocating full issues; it is not an error-reporting API.
Keep callbacks pure even in this path and verify installed async signatures.

For error UI use [errors](errors.md). For unknown external payloads choose safeParse
at an expected-failure boundary, or parse where the caller has a deliberate exception
contract. Avoid parsing the same payload repeatedly at every internal function call.
