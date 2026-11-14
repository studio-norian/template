# Codec Recipe Selection

Source: [Useful codecs](https://zod.dev/codecs?id=useful-codecs).

The following names identify examples on the source page, not built-in Zod exports.
Read and adapt the exact implementation for the installed version/runtime. Preserve
attribution/license notices when copying original code. Validate both sides and
convert expected exceptions to issues according to the current callback API.

| Official recipe | Use and review points |
| --- | --- |
| stringToNumber | Numeric text→number; accepted syntax, whitespace, finite range and canonical decimal output. |
| stringToInt | Integer text; reject fractional syntax and unsafe integers rather than truncating silently. |
| stringToBigInt | Integer text beyond safe Number range; choose sign/leading-zero grammar. |
| numberToBigInt | Require safe integral numbers; reverse conversion can lose precision outside that range. |
| isoDatetimeToDate | ISO timestamps→Date; offset, precision, invalid dates and normalization. |
| epochSecondsToDate | Epoch seconds; multiply by 1000 and define fractional/rounding policy. |
| epochMillisToDate | Epoch milliseconds; enforce representable Date range. |
| json(schema) | JSON text→validated data; guard JSON.parse, validate serialization output and report issues. |
| utf8ToBytes / bytesToUtf8 | TextEncoder/TextDecoder; choose invalid-sequence and byte-view behavior. |
| base64ToBytes | Runtime atob/btoa or compatible implementation; binary bytes are not arbitrary Unicode text. |
| base64urlToBytes | URL-safe alphabet/padding normalization; test empty data and invalid lengths. |
| hexToBytes | Validate even length/alphabet; specify canonical letter case. |
| stringToURL | WHATWG URL instance; normalization can change original spelling. |
| stringToHttpURL | URL restricted to HTTP(S); add application host policy where needed. |
| uriComponent | encodeURIComponent/decodeURIComponent; malformed escapes can throw. |

## Implementation workflow

1. Select the wire type and domain type, including invalid/empty values.
2. Read the linked recipe section and check required globals in all deployment targets.
3. Validate ranges before conversions that can overflow, round, truncate or normalize.
4. Keep callbacks pure; do not fetch or persist while converting representation.
5. Check canonical forward/reverse outputs with representative edge cases.

For JSON persistence, parse text and schema separately if the caller needs to distinguish
syntax errors from contract errors. For cryptographic data, syntax/encoding conversion
does not perform encryption, signature verification or constant-time comparison.
Use the domain's existing library for those operations rather than adding them to a codec.
