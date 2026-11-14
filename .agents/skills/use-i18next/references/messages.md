# Messages, Grammar and Rich Content

Sources: [essentials](https://www.i18next.com/translation-function/essentials),
[interpolation](https://www.i18next.com/translation-function/interpolation),
[plurals](https://www.i18next.com/translation-function/plurals),
[context](https://www.i18next.com/translation-function/context),
[nesting](https://www.i18next.com/translation-function/nesting),
[ICU/MF2](https://www.i18next.com/how-to/using-icu-or-mf2).

## Design messages

Use stable semantic keys and translate complete sentences. Concatenating translated
fragments prevents translators from changing word order. Pass dynamic values through
interpolation; never use user text as a translation key by accident. Separate identical
English words when they have different contextual meanings.

Use explicit namespace/keyPrefix rather than encoding accidental lookup assumptions.
Fallback key arrays can map a bounded set of service errors to a general message;
keep server/internal exception details out of user copy. defaultValue is a fallback,
not evidence that all language resources contain the key.

## Plural and context contract

Pass a numeric `count`, including zero. Modern JSON plural forms use CLDR suffixes
such as `_one`, `_other`, and language-specific `_zero`, `_two`, `_few`, `_many`.
Do not migrate `_plural` examples literally into modern JSON resources. The special
zero form can express “No items”; verify the target language's categories rather
than assuming every language has two forms. Ordinal messages use the documented
ordinal option and corresponding suffixes.

```ts
// With the resources in setup.md and the string-key API:
const label = instance.t('items', { count: 0 });
```

This snippet assumes an initialized instance. Context selects grammatical/domain
variants (for example context plus count); use bounded context values. Do not infer
a person's grammatical identity from their name. Translators need clear context notes.

## Other message structures

Nesting reuses translations but can make grammar brittle; pass the needed options
and avoid recursive cycles. `returnObjects`/`joinArrays` are deliberate APIs, not a
replacement for domain data. Don't render an object result as a React text child.
Key/namespace separators can be disabled for literal/natural-language keys; align
extractor, runtime and types before changing them.

Use Trans for sentences containing React nodes; keep named component placeholders
stable. The React guide explains loading and props. Do not put arbitrary executable
markup into resources. Translation-provided link props still need the application's
URL policy, particularly with externally managed resources.

## Alternative syntaxes

Choose ordinary i18next JSON, ICU via i18next-icu, or MF2 via i18next-mf2 deliberately.
These plugins change message evaluation: JSON-specific plural/context suffixes,
nesting, built-in formatters and returnObjects must not be assumed to work unchanged.
Read the plugin's official compatibility and typing guidance before mixing syntax.
Migrate resources and extraction tooling together; verify plural categories and
interpolation requirements after conversion.
