# Language Selection, Fallback, Formatting and RTL

Sources: [fallback](https://www.i18next.com/principles/fallback),
[formatting](https://www.i18next.com/translation-function/formatting),
[API](https://www.i18next.com/overview/api),
[browser detector](https://github.com/i18next/i18next-browser-languageDetector).

1. Define supported locales and handling of region variants (for example es-MX → es).
   Decide language-only loading versus region-specific resources explicitly.
2. Define detection priority: an explicit saved selection normally precedes device
   language. URL/cookie/browser detectors are choices, not all mandatory inputs.
3. Choose a single persistence owner. A detector cache and Zustand preference must
   not race to overwrite one another. Native persistent storage is asynchronous;
   await its hydration through a deterministic bootstrap path.
4. Await changeLanguage and handle failures. Prevent rapid choices from allowing an
   older operation to overwrite the latest selection/persistence/UI status.
5. Persist the intended accepted preference and update document metadata. If users
   can select “system”, store that policy separately from a resolved language code.

`language`, `languages` and `resolvedLanguage` are not interchangeable: requested
language, lookup hierarchy and resolved language serve different purposes. Use the
documented resolved language or your normalized policy when displaying current selection.
Use `i18n.dir(lng)` for direction instead of hand-maintained RTL heuristics. Match
logical CSS properties and Mantine's direction provider; mirror directional icons
only when their meaning requires it, not every SVG.

## Formatting

Use Intl.NumberFormat/DateTimeFormat/RelativeTimeFormat/ListFormat or documented
i18next Intl formatters. Pass currency, unit, timezone and precision deliberately.
Language is not currency or timezone. A date-only value must not shift days because
it was treated as UTC midnight then formatted in a local timezone.

Recreate/memoize formatters by locale and formatting options. Use translated message
structure around formatted values instead of joining fragments. Relative times require
a product refresh cadence; changing locale alone does not update elapsed time.
Parsing user-entered localized numbers/dates is separate from display formatting.

## Acceptance

Test an unsupported language, a region-only match, a missing namespace/key, an empty
translation, a failed resource load, persisted reload and fast consecutive switches.
Verify document language, direction, number/date conventions and keyboard focus in the
language selector. Long labels and RTL should remain usable at narrow window sizes.
