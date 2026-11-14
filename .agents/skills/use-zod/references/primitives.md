# Primitives, Literals, Numbers, Enums, and Coercion

Source: [Schema API](https://zod.dev/api).

## Primitive model

Constructors include string, number, bigint, boolean, symbol, undefined, null and
void. unknown/any accept arbitrary values (unknown retains type safety); never accepts
none. z.nan accepts NaN separately: ordinary z.number rejects NaN and infinities in v4.
z.literal accepts one or multiple literal values; inspect .values for a multi-literal
schema. Symbol literals are not supported in v4; declared object symbol keys are a
separate newer feature.

Numbers support gt/gte/lt/lte, min/max, positive/nonnegative/negative/nonpositive,
multipleOf and integer constraints. Use z.int for safe integers; int32/uint32 and
float32/float64 express documented numeric ranges. int64/uint64 are bigint schemas.
Do not use floating-point multipleOf as a financial arithmetic strategy; choose the
domain's integer-minor-unit or decimal representation. Bigint has its own bounds/
multiple checks and cannot be JSON.stringify'd directly.

z.date validates Date instances, rejecting invalid dates, with min/max date bounds.
It does not accept an ISO string automatically. Use a deliberate codec/coercion for
wire dates. Numeric range and integer requirements should precede lossy conversion.

## Enums and booleans

Use z.enum with an inline literal tuple or `as const` array to preserve a narrow
union. It also accepts enum-like objects/TypeScript enums in v4; prefer it over
deprecated nativeEnum. .enum exposes enum values; .extract and .exclude derive subsets.
Widening an array to string[] loses literal inference even if runtime checks work.

z.boolean accepts true/false only. z.stringbool parses configurable truthy/falsy
strings (defaults include true/false, 1/0, yes/no, on/off), case-insensitively unless
configured otherwise. It is suitable for explicit environment flag syntax; it is
not equivalent to Boolean coercion. Test accepted aliases and output canonicalization.

## Coercion is JavaScript conversion

| Schema | Conversion and important case |
| --- | --- |
| z.coerce.string | String(value): null becomes 'null', not a missing value. |
| z.coerce.number | Number(value): '' and null become 0. |
| z.coerce.boolean | Boolean(value): 'false' is true. |
| z.coerce.bigint | BigInt(value): unsupported/nonintegral inputs cannot convert. |
| z.coerce.date | new Date(value): acceptance/normalization differs from ISO syntax checks. |

Coerced input types default to unknown; a generic can constrain the TypeScript input
contract without changing the runtime conversion algorithm. For controlled input
syntax, validate a string first and pipe/transform it, rather than broadly accepting
every constructor-coercible value. Specify whitespace, empty and missing policies
before conversion. Use [pipelines](pipelines.md) for processing order and fallbacks.
