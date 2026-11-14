# Bidirectional Codecs

Source: [Codecs](https://zod.dev/codecs). Introduced in Zod 4.1.

```ts
const DateCodec = z.codec(z.iso.datetime(), z.date(), {
  decode: value => new Date(value),
  encode: value => value.toISOString(),
})
const date = z.decode(DateCodec, '2026-11-13T12:00:00Z')
const wire = z.encode(DateCodec, date)
```

The input schema defines the wire representation; the output schema defines the
domain representation. Decode validates input, converts and validates output; encode
runs in reverse. parse is forward decode with unknown input, whereas decode takes a
typed input and encode takes a typed output. They still validate at runtime.

Codecs compose inside objects, arrays and pipes. Schema .in/.out exposes direct
sides; use runtime z.input/z.output for nested extraction where supported. The current
z.invertCodec(codec) API swaps its schemas and callbacks. It only inverts the supplied
codec, not codecs nested inside another schema; invert those explicitly when composing.

Safe and async variants include safeDecode/safeEncode, decodeAsync/encodeAsync and
safeDecodeAsync/safeEncodeAsync. Choose async when either schema or callback requires
it. Classic exposes corresponding methods; functional operations suit Mini/Core.

## Reverse semantics

- Refinements run in both directions. Encoding uses passes to establish structural
  validity before running refinements and reverse conversions.
- Pipes reverse their order while encoding. An ordinary transform has no inverse:
  any one-way transform nested anywhere makes encoding throw a runtime error, not
  a recoverable validation issue. safeEncode does not make it invertible.
- default/prefault/catch apply forward only, not as reverse repair mechanisms.
  Encode input must satisfy the output contract.
- stringbool has defined bidirectional semantics; encoding produces a canonical
  configured string rather than necessarily the original accepted alias.

## Verify the contract

Test invalid wire input, invalid domain input and callbacks, plus both round trips:
decode(encode(domain)) should preserve the supported domain meaning; encode(decode(wire))
may canonicalize formatting. Dates normalize precision/timezones; URLs can normalize
spelling; numeric text may lose leading zeros. Specify equality by contract rather
than insisting on textual identity for every accepted alias.

Use [recipes](codec-recipes.md) for concrete conversion families. These recipes are
source implementations to adapt, not named exports automatically included in Zod.
