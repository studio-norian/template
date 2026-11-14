# Sources, Attribution, and Coverage

Consulted: November 13, 2026. Primary source: [Zod](https://zod.dev/), by Colin
McDonnell and the Zod contributors. This skill is an original operational synthesis
with references, not a verbatim website mirror. Zod's source is MIT-licensed; retain
upstream copyright/license notices when redistributing original code. Documentation,
blog benchmarks and third-party linked projects retain their respective attribution.

## Discovery and scope

- [Documentation inventory](https://zod.dev/llms.txt)
- [Combined documentation](https://zod.dev/llms-full.txt)
- [Blog index](https://zod.dev/blog)
- [Source and releases](https://github.com/colinhacks/zod)

The inventory lists 17 documentation pages plus their sections. The tables below map
every listed page and section to a local topic. Query IDs are reproduced exactly:
append `?id=<section-id>` to the linked canonical page to open a section (for example,
[coercion](https://zod.dev/api?id=coercion)). Each backtick-delimited ID in the tables
belongs to the page stated in that table's heading. Topic references also link directly
to canonical sources. The five blog posts are mapped separately.

This inventory covers the documentation and blog visible at consultation time, not
all external ecosystem manuals, historical GitHub releases, translations or web assets.
Sitemap and arbitrary `.md` URL conventions were unavailable; use llms.txt instead.
Ignore MDX comments in llms-full.txt: some contain obsolete/proposed material rather
than current published guidance. For exact signatures load the relevant page and
installed types, not the entire combined document.

## [Introduction](https://zod.dev/)

| Section IDs | Local reference |
| --- | --- |
| `introduction`, `features`, `installation`, `requirements`, `strict` | [Setup](setup.md) |
| `ecosystem`, `sponsors`, `platinum`, `gold`, `silver`, `bronze` | [Integrations/context](integrations.md) |

## [Basic usage](https://zod.dev/basics)

| Section IDs | Local reference |
| --- | --- |
| `defining-a-schema`, `parsing-data`, `handling-errors`, `inferring-types` | [Parsing](parsing.md), [errors](errors.md) |

## [Defining schemas](https://zod.dev/api)

| Section IDs | Local reference |
| --- | --- |
| `primitives`, `coercion`, `literals`, `numbers`, `integers`, `bigints`, `booleans`, `dates` | [Primitives](primitives.md) |
| `enums`, `enum`, `exclude`, `extract`, `stringbool`, `unknown`, `never` | [Primitives](primitives.md) |
| `strings`, `string-formats`, `emails`, `uuids`, `urls`, `phone-numbers` | [Strings](strings.md) |
| `iso-datetimes`, `iso-dates`, `iso-times`, `ip-addresses`, `ip-blocks-cidr`, `mac-addresses` | [Strings](strings.md) |
| `credit-card-numbers`, `currency-codes`, `ibans`, `jwts`, `hashes`, `custom-formats`, `template-literals` | [Strings](strings.md) |
| `optionals`, `nullables`, `nullish`, `objects`, `zstrictobject`, `zlooseobject`, `catchall` | [Objects](objects.md) |
| `shape`, `keyof`, `extend`, `safeextend`, `pick`, `omit`, `partial`, `exactpartial`, `deep-partial`, `required`, `symbol-keys` | [Objects](objects.md) |
| `recursive-objects`, `circularity-errors`, `arrays`, `tuples` | [Collections](collections.md) |
| `unions`, `exclusive-unions-xor`, `discriminated-unions`, `zgetdiscriminatedoption`, `intersections` | [Unions](unions.md) |
| `records`, `zrecord`, `zpartialrecord`, `zlooserecord`, `maps`, `sets`, `files`, `promises`, `json` | [Collections](collections.md) |
| `instanceof`, `property`, `properties`, `branded-types`, `readonly`, `functions`, `custom`, `apply`, `matching-an-existing-type` | [Advanced](advanced.md) |
| `refinements`, `refine`, `error`, `abort`, `path`, `when`, `superrefine`, `check` | [Refinements](refinements.md) |
| `codecs` | [Codecs](codecs.md) |
| `pipes`, `input-output`, `transforms`, `transform`, `preprocess`, `defaults`, `prefaults`, `catch` | [Pipelines](pipelines.md) |

## [Codecs](https://zod.dev/codecs)

| Section IDs | Local reference |
| --- | --- |
| `inverting-codecs`, `composability`, `type-safe-inputs`, `async-and-safe-variants`, `how-encoding-works` | [Codecs](codecs.md) |
| `codecs`, `pipes`, `refinements`, `defaults-and-prefaults`, `catch`, `stringbool`, `transforms` | [Codecs](codecs.md), [pipelines](pipelines.md) |
| `useful-codecs`, `stringtonumber`, `stringtoint`, `stringtobigint`, `numbertobigint` | [Recipes](codec-recipes.md) |
| `isodatetimetodate`, `epochsecondstodate`, `epochmillistodate`, `jsonschema` | [Recipes](codec-recipes.md) |
| `utf8tobytes`, `bytestoutf8`, `base64tobytes`, `base64urltobytes`, `hextobytes`, `stringtourl`, `stringtohttpurl`, `uricomponent` | [Recipes](codec-recipes.md) |

## [Compilation](https://zod.dev/compile)

| Section IDs | Local reference |
| --- | --- |
| `zcompile`, `import-zodcompile`, `how-it-works`, `unsupported-schemas`, `content-security-policy`, `bundle-size`, `benchmarks` | [Performance](performance.md) |

## [Customizing errors](https://zod.dev/error-customization)

| Section IDs | Local reference |
| --- | --- |
| `the-error-param`, `per-parse-error-customization`, `include-input-in-issues`, `global-error-customization`, `internationalization`, `locales`, `error-precedence` | [Errors](errors.md) |

## [Formatting errors](https://zod.dev/error-formatting)

| Section IDs | Local reference |
| --- | --- |
| `ztreeifyerror`, `zprettifyerror`, `zformaterror`, `zflattenerror` | [Errors](errors.md) |

## [Metadata and registries](https://zod.dev/metadata)

| Section IDs | Local reference |
| --- | --- |
| `registries`, `register`, `metadata`, `zglobalregistry`, `meta`, `describe`, `custom-registries`, `referencing-inferred-types`, `constraining-schema-types` | [Metadata](metadata.md) |

## [JSON Schema](https://zod.dev/json-schema)

| Section IDs | Local reference |
| --- | --- |
| `zfromjsonschema`, `ztojsonschema`, `io`, `target`, `metadata`, `unrepresentable`, `cycles`, `reused`, `override` | [JSON Schema](json-schema.md) |
| `conversion`, `string-formats`, `numeric-types`, `object-schemas`, `file-schemas`, `nullability`, `registries` | [JSON Schema](json-schema.md) |

## [Ecosystem](https://zod.dev/ecosystem)

| Section IDs | Local reference |
| --- | --- |
| `resources`, `api-libraries`, `form-integrations`, `zod-to-x`, `x-to-zod`, `mocking-libraries`, `powered-by-zod`, `zod-utilities` | [Integrations](integrations.md) |

## [For library authors](https://zod.dev/library-authors)

| Section IDs | Local reference |
| --- | --- |
| `do-i-need-to-depend-on-zod`, `how-to-configure-peer-dependencies`, `which-subpaths-should-i-import-from`, `how-to-support-zod-3-alongside-zod-4`, `how-to-support-zod-and-zod-mini-simultaneously`, `how-to-accept-user-defined-schemas` | [Library authors](library-authors.md) |

## [Zod Core](https://zod.dev/packages/core)

| Section IDs | Local reference |
| --- | --- |
| `schemas`, `internals`, `parsing`, `checks`, `errors`, `issues` | [Library authors](library-authors.md) |

## [Zod Mini](https://zod.dev/packages/mini)

| Section IDs | Local reference |
| --- | --- |
| `tree-shaking`, `when-not-to-use-zod-mini`, `dx`, `backend-development`, `internet-speed`, `zodminitype` | [Mini](mini.md), [performance](performance.md) |
| `parse`, `check`, `register`, `brand`, `clonedef`, `no-default-locale` | [Mini](mini.md) |

## [Zod Classic](https://zod.dev/packages/zod)

This page has no additional section links in llms.txt. Route to [setup](setup.md)
for package selection and [index](index.md) for the shared schema API.

## [Migration guide](https://zod.dev/v4/changelog)

All sections route through [versions](versions.md), then the corresponding topic
for current behavior. Historical removal claims need the 4.5/4.6 qualifications.

| Section IDs | Additional local reference |
| --- | --- |
| `error-customization`, `deprecates-message-parameter`, `drops-invalid_type_error-and-required_error`, `drops-errormap`, `zoderror`, `updates-issue-formats`, `changes-error-map-precedence`, `deprecates-format`, `deprecates-flatten`, `drops-formerrors`, `drops-errors`, `deprecates-addissue-and-addissues` | [Errors](errors.md) |
| `znumber`, `no-infinite-values`, `safe-no-longer-accepts-floats`, `int-accepts-safe-integers-only`, `zcoerce-updates` | [Primitives](primitives.md) |
| `zstring-updates`, `deprecates-email-etc`, `stricter-uuid`, `no-padding-in-base64url`, `drops-zstringip`, `updates-zstringipv6`, `drops-zstringcidr` | [Strings](strings.md) |
| `default-updates`, `defaults-applied-within-optional-fields` | [Pipelines](pipelines.md) |
| `zobject`, `deprecates-strict-and-passthrough`, `deprecates-strip`, `drops-nonstrict`, `drops-deeppartial`, `changes-zunknown-optionality`, `deprecates-merge` | [Objects](objects.md) |
| `znativeenum-deprecated`, `zliteral`, `drops-symbol-support`, `zostring-etc-dropped`, `static-create-factories-dropped` | [Primitives](primitives.md), [versions](versions.md) |
| `zarray`, `changes-nonempty-type`, `zpromise-deprecated`, `zrecord`, `drops-single-argument-usage`, `improves-enum-support` | [Collections](collections.md) |
| `zfunction`, `adds-implementasync` | [Advanced](advanced.md) |
| `refine`, `ignores-type-predicates`, `drops-ctxpath`, `drops-function-as-second-argument` | [Refinements](refinements.md) |
| `zintersection`, `throws-error-on-merge-conflict` | [Unions](unions.md) |
| `internal-changes`, `updates-generics`, `adds-zcore`, `moves-_def`, `drops-zodeffects`, `adds-zodtransform`, `drops-zodpreprocess`, `drops-zodbranded` | [Library authors](library-authors.md) |

## [Zod 4 release notes](https://zod.dev/v4)

| Section IDs | Local reference |
| --- | --- |
| `versioning`, `why-a-new-major-version`, `wrapping-up` | [Versions](versions.md) |
| `benchmarks`, `14x-faster-string-parsing`, `7x-faster-array-parsing`, `65x-faster-object-parsing`, `100x-reduction-in-tsc-instantiations`, `2x-reduction-in-core-bundle-size` | [Performance](performance.md) |
| `introducing-zod-mini`, `66x-reduction-in-core-bundle-size` | [Mini](mini.md) |
| `metadata`, `the-global-registry`, `meta` | [Metadata](metadata.md) |
| `json-schema-conversion` | [JSON Schema](json-schema.md) |
| `recursive-objects`, `file-schemas` | [Collections](collections.md) |
| `internationalization`, `error-pretty-printing`, `simplified-error-customization` | [Errors](errors.md) |
| `top-level-string-formats`, `custom-email-regex`, `template-literal-types` | [Strings](strings.md) |
| `number-formats`, `stringbool`, `multiple-values-in-zliteral` | [Primitives](primitives.md) |
| `upgraded-zdiscriminatedunion` | [Unions](unions.md) |
| `refinements-live-inside-schemas` | [Refinements](refinements.md) |
| `overwrite` | [Pipelines](pipelines.md) |
| `an-extensible-foundation-zodv4core` | [Library authors](library-authors.md) |

## [Versioning](https://zod.dev/v4/versioning)

| Section IDs | Local reference |
| --- | --- |
| `update--july-8th-2025`, `versioning-in-zod-4`, `why`, `why-cant-libraries-just-support-v3-and-v4-simultaneously` | [Versions](versions.md), [library authors](library-authors.md) |

## Blog coverage and newer behavior

| Source | Local reference / purpose |
| --- | --- |
| [Zod 4.6](https://zod.dev/blog/zod-4-6) | [Parsing](parsing.md), [advanced](advanced.md), [JSON Schema](json-schema.md), [errors](errors.md), [performance](performance.md), [versions](versions.md): validate, properties, importer keywords, IBAN, locales, withParser, lazy errors and recursive memory fix. |
| [Zod 4.5](https://zod.dev/blog/zod-4-5) | [Versions](versions.md) and linked API topics: compile, partials, formats, schema memory, cycles and changed parsing semantics. |
| [Reducing memory footprint](https://zod.dev/blog/reducing-memory-footprint) | [Performance](performance.md): lazy method binding, retained heap and measurement caveats. |
| [Introducing z.compile](https://zod.dev/blog/introducing-z-compile) | [Performance](performance.md): generated fast path, fallback, global mode, CSP and bundle tradeoffs. |
| [Clerk fellowship](https://zod.dev/blog/clerk-fellowship) | [Integrations/context](integrations.md): historical funding and planned v4 work, not today's API/version contract. |

## Maintenance and verification

Fetch llms.txt and compare all page URLs and query IDs with this map. Check the blog
index for additions, then read changed source sections and installed declarations.
Review conflicting historical claims explicitly, update routing/date, check links,
and run `npm run check:agents`. A responding page URL does not by itself prove a
section exists; compare IDs to the official inventory as a separate check.

Review a representative workflow (unknown configuration→schema→safeParse→issues or
parsed output), a codec round trip, and an unrelated request that should not load
this skill. Skill loading verifies discovery, not the runtime correctness of every
possible Zod integration. Coverage counts describe a dated inventory, not universal expertise.
