# Strings, Formats, and Template Literals

Source: [String API](https://zod.dev/api?id=strings),
[formats](https://zod.dev/api?id=string-formats),
[4.5 changes](https://zod.dev/blog/zod-4-5).

## Text operations

z.string supports min/max/length, regex, includes, startsWith, endsWith, uppercase/
lowercase checks, and trim/toLowerCase/toUpperCase/normalize operations. Distinguish
checking case from changing it. Order matters: trim before min(1) if whitespace-only
input is invalid. Avoid stateful regex assumptions and check Unicode requirements.
Since 4.5 lengths count Unicode code points, not UTF-16 code units or user-perceived
grapheme clusters; emoji sequences may count as several. Use a deliberate grapheme
check when the product requires it.

Top-level format constructors are preferred to deprecated fluent string format methods.
Each is still a string schema with further supported checks. Use the source for exact
options and exported z.regexes patterns rather than inventing a format name.

| Family | Selection and caveats |
| --- | --- |
| z.email | Default pragmatic email regex; pattern option selects HTML5/RFC/Unicode policy as documented. Doesn't prove deliverability. |
| z.uuid, z.guid | UUID variant/version checks versus permissive UUID-like GUID format; version-specific constructors available. |
| z.url, z.httpUrl | WHATWG URL semantics; constrain protocol/hostname and optional normalization deliberately. |
| z.hostname, z.ipv4, z.ipv6, z.cidrv4, z.cidrv6 | Host/address/network syntax; not reachability or network authorization. |
| z.e164, z.mac | Phone and MAC syntax; check supported options in installed types. |
| z.iso.datetime/date/time/duration | String syntax, not a Date instance or a timezone database. |
| z.jwt | JWT structure/optional algorithm label; does not verify signature, issuer, expiry or trust. |
| z.hash | Algorithm/encoding-specific digest syntax, not comparison or integrity verification by itself. |
| z.base64, z.base64url | Encoding syntax; base64url padding rules changed in v4. |
| z.hex, z.nanoid, z.cuid, z.cuid2, z.ulid, z.emoji | Encoded data/identifier or emoji syntax; choose the actual producer's format. |
| z.creditCard, z.currencyCode, z.iban | Card/Luhn, currency code and IBAN/checksum rules in current docs; version-gate newer constructors. |

The format inventory is version-sensitive. Payment/account syntax validation does
not establish account existence. Do not accept arbitrary URL protocols just because
a generic URL parser accepts them; apply the application's protocol/host policy.

## ISO precision

datetime defaults to UTC Z notation; offset:true permits timezone offsets, local:true
permits timezone-less local notation. precision controls fractional seconds and can
require minutes-only or whole-second forms as documented. Since 4.5 Z/offset forms
require seconds unless precision explicitly changes that. ISO regex validation is
not a substitute for calendar scheduling/timezone logic. Test leap days, offsets,
fractional precision and the canonical output of any Date conversion.

## Custom formats and template literals

z.stringFormat(name, predicateOrRegex) attaches a named invalid_format issue rather
than a generic custom issue. Use a pure predicate and meaningful errors.
z.templateLiteral combines string literals and compatible schemas into a template
literal type and regex-based validation, e.g. a number followed by a unit enum.
Inner custom refinements are not enforced as arbitrary executable template checks;
add a final refinement for domain constraints the compiled pattern cannot express.

In 4.6, base64/base64url template-literal composition checks the alphabet but does
not carry the standalone length/padding code checks. Validate the standalone value
separately when those matter. Exported regexes and JSON Schema patterns can differ
from internal runtime patterns. The 4.6 emoji fix rejects component-only strings
such as plain digits or a lone joiner; valid keycaps/ZWJ emoji remain supported.
The email pattern's lookaheads/capture groups also changed without changing standalone
acceptance; avoid relying on internal capture groups or exact pattern snapshots.
