# Unions, Discriminators, XOR, and Intersections

Source: [Unions](https://zod.dev/api?id=unions),
[discriminated unions](https://zod.dev/api?id=discriminated-unions),
[intersections](https://zod.dev/api?id=intersections).

Use z.union for alternative contracts: it tries options in order and returns the
first successful parsed result. Overlapping loose/stripping objects can let an early
branch succeed unexpectedly. Prefer a discriminator when the protocol provides one,
or make branches intentionally distinct. `.options` exposes option schemas.

z.xor (current API) requires exactly one matching option. It must inspect ambiguity,
so it is not a faster union. Test values matching none, one and multiple branches,
including effects of stripping/defaults. Check minimum version and compilation support.

## Discriminated protocols

```ts
const Result = z.discriminatedUnion('status', [
  z.object({ status: z.literal('ok'), value: z.string() }),
  z.object({ status: z.literal('error'), message: z.string() }),
])
```

The discriminator selects the relevant option and produces a useful inferred union.
Zod 4 supports more discriminator forms and composing nested discriminated unions;
consult the source before combining union/pipe discriminators. Do not assume every
arbitrary refinement can serve as a discriminator. z.getDiscriminatedOption (4.5+)
retrieves an option by discriminator value; check its installed signature/result
for unknown values rather than reading private maps.

## Intersections

z.intersection validates both sides and merges their parsed results. This is an
intersection of contracts, not sequential transformation or ordinary object extension.
Incompatible transformed results can cause a merge conflict and throw an ordinary
Error, including from safeParse; use a pipe when the second schema should receive
the first schema's output. Current 4.5 intersection/object handling differs from
earlier versions, especially with strict/extra-key policies; test the exact shape.

For object composition prefer extend/safeExtend or explicit shape spread to retain
object utilities. For conditional forms prefer a discriminated union over one large
object with every field optional, when branches genuinely have different requiredness.
Preserve structured nested union errors for diagnosis; flattening can hide why each
candidate failed. Measure branch ordering with representative inputs before optimizing.
