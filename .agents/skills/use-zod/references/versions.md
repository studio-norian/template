# Migration and Version-sensitive Behavior

Sources: [Migration guide](https://zod.dev/v4/changelog),
[Zod 4 release](https://zod.dev/v4), [versioning](https://zod.dev/v4/versioning),
[4.5](https://zod.dev/blog/zod-4-5), [4.6](https://zod.dev/blog/zod-4-6).

The consulted site describes stable Zod 4.6. Zod 3 is functionally end-of-life, but
an existing app's installed dependencies govern migration. The v3.25 package carried
versioned v4 subpaths during rollout; root zod moved to v4 with the major release.
Don't use historical release/versioning prose as evidence that today's v4 is beta.

## Zod 3→4 migration map

| Area | Required review |
| --- | --- |
| Error customization | Unified error replaces errorMap/invalid_type_error/required_error; message deprecated; precedence changed. |
| Errors | Use issues, not removed errors/formErrors; issue variants changed; format/flatten/addIssue helpers deprecated. |
| Numbers | number rejects infinities; int/safe accept safe integers, not arbitrary floats. |
| String formats | Prefer top-level formats; UUID stricter, base64url unpadded; replace ip/cidr with version-specific constructors. |
| Coercion | Input defaults to unknown; generic annotations do not alter conversion. |
| Defaults | Short-circuit output-typed defaults; prefault for parsed input fallback; defaults apply inside optional fields. |
| Objects | Prefer strictObject/looseObject and explicit object construction; nonstrict removed; merge deprecated. |
| Partial objects | Old object .deepPartial removed; newer standalone z.deepPartial is a different API. |
| any/unknown fields | Required type inference changed; runtime requiredness further changed in 4.4. |
| Enums/literals | z.enum replaces nativeEnum; multi-literals supported; symbol literals removed. |
| Arrays/promises/functions | nonempty no longer infers tuple; promise deprecated; function is a factory with implementAsync. |
| Refinements | Type predicates no longer narrow; ctx.path and function second argument removed. |
| Constructors | ostring/onumber/oboolean conveniences and static .create factories removed. |
| Records | Both key/value required; enum keys exhaustive; partialRecord for sparse enums. |
| Intersections | Unmergeable output can throw Error rather than a Zod validation issue. |
| Internals | Generic signatures changed; _def moved to _zod.def; ZodEffects/ZodPreprocess/ZodBranded removed/reworked; ZodTransform/Core introduced. |

Follow the actual changelog for exact replacements and issue shapes. Don't run a
codemod blindly across generated or unrelated files. Check adapter peers and imported
schema classes before changing the package range; a successful app type-check alone
does not prove changed parse/default/error semantics are acceptable.

## Later releases

| Version | Relevant changes |
| --- | --- |
| 4.1 | Codecs and typed encode/decode, safe and async direction variants. |
| 4.4 | any/unknown object keys runtime-required. |
| 4.5 | compile, deepPartial/exactPartial, runtime input/output, toZod, getDiscriminatedOption, symbol keys, cycles, string code-point lengths, stricter datetime seconds and revised records/intersections; standalone Mini and memory reduction. |
| 4.6 | validate/validateAsync, instance properties, withParser, six JSON Schema import keywords, IBAN, lazy safeParse error materialization, recursive memory fix. |
| 4.6.1 | Tajik locale (tg) noted in the 4.6 announcement. |
| 4.6.4 | URL rejection uses URL.canParse/URL.parse fast paths where applicable. |

Additional 4.6 fixes affect numeric enum .options (reverse mappings removed), emoji
component-only inputs, base64 composition, email regex representation and JSON Schema
check folding. Classic format/min/max metadata getters now materialize on first read;
Object.keys/Object.assign cannot be used to enumerate the full schema contract.
CommonJS namespace-call performance improved; ESM and ordinary instance methods
have different costs. Review the announcement when these observable details matter.

Version-gate APIs whose exact introduction is not recorded here by checking installed
exports/types and current release notes. Do not upgrade solely because a new helper
appears in this reference. Documentation conflicts requiring special care:

- Old “deepPartial removed without replacement” refers to the old method, before 4.5.
- Old cycle warnings predate Classic cycle support; Mini still needs registration.
- Generic parse-time error wording predates 4.6 lazy safeParse message creation.
- Older blanket numeric-record/intersection rules may no longer describe 4.5+.

Retest accepted and rejected payloads, inferred input/output, default order, errors,
serialization and integration adapters for the chosen migration.
