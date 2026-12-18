# Verification and Troubleshooting

Sources: [React testing](https://react.i18next.com/misc/testing),
[API events](https://www.i18next.com/overview/api),
[migration](https://www.i18next.com/misc/migration-guide).

Use a fresh initialized instance per isolated test; do not let global language leak
between tests. A mock t that returns keys can test component wiring but cannot test
plurals, interpolation, fallback or loading. Use real small resources for those cases.
Await initialization and language transitions rather than arbitrary delays.

| Symptom | Inspect / acceptance |
| --- | --- |
| Raw key displayed | Correct instance, language hierarchy, namespace, keyPrefix, resource loading and key spelling. |
| Escaped HTML/entity artifacts | React text escaping versus interpolation policy; Trans version and entity decoding. |
| Text never changes | Hook subscription, memo dependencies, translated strings captured in persisted state. |
| Hydration mismatch | Different initial languages or browser detection during prerender; deterministic first render. |
| Wrong plural | Numeric count, modern suffixes, correct language and message syntax plugin. |
| Empty values unexpectedly fallback | Explicit returnEmptyString/null behavior and installed major defaults. |
| UI language changes but errors do not | Error codes versus stored translated validation messages; revalidation policy. |
| Desktop-only failure | Packaged resource URL, offline asset availability and asynchronous native preference hydration. |

Check supported locales, fallback, zero/one/many, region matching, formatting timezone,
Trans links, accessibility labels, RTL, long text, reload and failed resource loading.
On upgrades review both i18next and react-i18next migration guides, types and plugin
compatibility. Do not apply old `_plural` or historical Trans subscription guidance
without checking versions. Follow the project verification rules for application changes;
for this skill's documentation maintenance use check:agents only.
