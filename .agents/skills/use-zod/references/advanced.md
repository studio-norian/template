# Advanced Schemas and Type Contracts

Source: [Schema API](https://zod.dev/api),
[4.6 properties](https://zod.dev/blog/zod-4-6#zproperties).

## Brands and readonly

.brand<'Name'> attaches a nominal TypeScript marker to successfully parsed values;
it does not add a runtime property or prevent callers from bypassing types. Brand
input/output direction options are version-sensitive; verify the intended side when
composing codecs. Use branding to distinguish validated domain values, not as proof
of authorization.

.readonly marks the inferred type readonly and freezes the parsed result with
Object.freeze. It is shallow: nested objects need their own treatment, and freezing
a Map/Set object does not generally prevent its collection mutation methods. Do not
advertise this as deep runtime immutability.

## Instances and property assertions

z.instanceof(Constructor) validates class identity and returns the same instance,
preserving its prototype/methods. Ensure Constructor exists in the runtime and account
for cross-realm instanceof behavior. z.property(name, schema) adds a property check;
4.6 z.properties(shape) returns checks to spread into .check. Classic instance schemas
also expose .properties(shape), which narrows the inferred intersection type.

Property checks assert in place: transformations/default results from property schemas
are discarded. They do not rewrite an instance. Use explicit conversion into a new
domain object when normalized properties must be materialized.

## Functions and custom contracts

z.function({ input, output }) creates a validated function factory in v4, not a normal
schema suitable for arbitrary nesting. input is a parameter schema list/tuple as
documented; .implement validates arguments and result, .implementAsync supports async
implementations. The input/output builder methods configure the same factory. Use
the async implementation API rather than a deprecated promise schema as the return
contract. Test thrown application errors separately from validation failures.

z.custom<T>(predicate) describes a custom runtime type. Without a validating predicate
it accepts anything and only asserts a type, so it is unsuitable for validating an
external payload. Check typeof/shape before accessing properties inside the predicate.
Custom callbacks should signal invalidity rather than throw for ordinary bad input.

.apply(helper, ...args) passes the schema to a reusable function, preserving normal
TypeScript inference. Give helpers generics constrained to the actual schema family,
instead of erasing the result to a broad ZodType and losing methods like .shape.

## Matching a type that already exists (4.5+)

```ts
type Player = { username: string; xp: number }
const Player = z.toZod<Player>()(
  z.object({ username: z.string(), xp: z.number() }),
)
```

toZod checks exact output-type equality and returns the schema unchanged. It does not
generate runtime validation from a TypeScript type. `satisfies z.ZodType<Player>`
checks assignability, which can allow extra keys, omitted optional keys or any-like
schemas. Prefer inferred types when no external contract forces duplication; when
matching generated/domain types, test runtime constraints too because equal structural
types do not express minimum lengths, ranges or semantic rules.
