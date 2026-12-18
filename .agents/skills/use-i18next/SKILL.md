---
name: use-i18next
description: Build, explain, debug and migrate i18next and react-i18next localization. Use for initialization, namespaces, language detection and persistence, translations, plurals, formatting, Trans, typed keys/selectors, resource loading, RTL, testing and static Next.js/Tauri integration.
---

# Use i18next

## Responsibility

Own localized messages and language selection. Leave layout decisions to design-ui-ux.

**Acceptance.** Check resource parity, fallback, switching and reload in the selected languages.

## Purpose and Scope

Implement reliable multilingual interfaces with i18next and react-i18next. Cover
resource design, runtime loading, React lifecycle, typing and verification. Translation
management services are optional; do not introduce one as a prerequisite.

## Inputs and Prerequisites

Start with `config/languages.ts`, `config/app.json` and the feature files in `lib/i18n/locales/`. Run `npm run i18n:generate` after adding or retiring namespaces. Check both generated resource exports and registered defaults. Keep top-level keys unique across files.

Inspect manifests/lockfiles, current initialization, resources, supported languages,
default locale, persistence owner and rendering environment. Determine whether the
request changes UI language, regional formatting, or both. They need not be identical.
Resolve installation/configuration status from root AGENTS.md and the lockfile.
For non-trivial user-facing tone, hierarchy or state-clarity decisions, consult
[how-design](../how-design/SKILL.md); routine copy changes follow the existing
product voice and the i18next contract.

For shared preference/form/cache ownership, read [application state](../../state/app.md).

## Reference Routing

Start with [index](references/index.md); read only the task's topic guides. Check
[sources](references/sources.md) before using version-sensitive selector or Trans APIs.
All reference paths are skill-relative; application paths are project-root-relative.

## Workflow

Stress layouts with long localized domain terms, plural counts and empty content. Keep implementation details out of product copy.

1. **Inspect:** find the actual instance/provider and initialization promise; establish
   installed versions rather than copying the latest site's defaults.
2. **Design:** choose supported locales, fallback, namespace boundaries, key style,
   message syntax, detection priority and persistent preference owner.
3. **Initialize:** configure one intended instance per application scope, load required
   resources before translation, and provide explicit loading/failure behavior.
4. **Implement:** translate complete messages and accessible names; use count/context,
   Intl formatting and Trans where necessary. Keep business IDs independent of language.
5. **Integrate:** preserve RHF drafts and Query cache ownership on language changes;
   update document lang/dir, persist accepted selection, and respect static prerendering.
6. **Verify:** use [verification](references/verification.md), type-check typed keys and
   exercise language switching, fallback, plural and reload behavior in the actual UI.
7. **Report:** list changed resources/configuration, supported behavior, checks run and
   remaining untranslated content or runtime limitations.

## Expected Output

An initialized provider, scoped translation resources, correctly typed call sites and
language selection wired to the project's real persistence boundary as required.
No ad-hoc parallel translation dictionary or hard-coded translated business state.

## Failure and Recovery

For raw keys, inspect instance, namespace and load readiness before adding fallback
strings. For hydration mismatches, align initial locale/resources instead of suppressing
warnings. For stale text, inspect subscriptions and captured translated values. For
typing failures, inspect resource augmentation and installed API before using casts.

## Example

“Add Spanish/English settings with a persistent selector”: read setup, React and
language guides, implement deterministic initial rendering and accepted switch/reload,
then test plural messages and translated accessibility labels. An unrelated Rust
algorithm change should not load this skill.
