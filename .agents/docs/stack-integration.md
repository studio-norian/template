# Cross-Skill Integration Playbook

Read when a feature crosses library boundaries or a generic example conflicts with
this starter. Root `AGENTS.md` summarizes stack boundaries; manifests and lockfiles
own dependency versions. This document explains how to apply those
decisions without loading every skill or duplicating every library's documentation.

## Integration boundaries

- The app is a static Next.js export embedded by Tauri. Avoid module-scope browser
  or native access during prerendering; native features need explicit web behavior.
- Mantine presents UI; Lucide supplies product icons; Motion supplies animations.
  Put user-facing copy in i18next resources and keep accessible names translated.
- React Hook Form owns form drafts and Zod validates inputs. Do not introduce a
  second form owner through `@mantine/form`.
- Zustand owns shared client state and deliberately persisted local records. Query
  owns asynchronous results/cache. Never mirror the same records between both.
- Persistence needs explicit storage, version, validation and hydration policies.
  Items and preferences use separate localStorage-backed Zustand stores. Mantine's
  color-scheme manager persists the theme; preferences do not mirror that value.
- SQL, Log and Opener are installed for native features; Items does not open SQLite.
  Add native commands only when a feature needs OS/runtime capabilities.

## Evidence and reference selection

1. Read the task's rules and primary skill, then only relevant topic references.
2. Check installed exports/types and version-matched official documentation. A dated
   snapshot is evidence for its recorded version, not permission to downgrade packages.
3. Load a companion skill only when implementing its responsibility. Merely importing
   a previously configured component does not require rereading every setup guide.
4. Treat upstream examples as learning material. Adapt their form owner, icons, copy,
   data boundary and runtime assumptions to the selected project stack.
5. Distinguish installed packages, configured providers and implemented behavior.
   Installation alone does not create persistence, translations or generated bindings.

## Minimal task bundles

| Task | Primary skill | Companion when its boundary changes |
| --- | --- | --- |
| UI composition/theme | use-mantine | use-lucide-icons for icons; use-i18next for message/resource behavior. |
| Editable form | use-react-hook-form | use-zod for parsing; use-mantine for input adapters; use-tanstack-query for save lifecycle. |
| Async remote/native records | use-tanstack-query | use-tauri2 for native runtime implementation; use-specta only when generated contracts are adopted. |
| Local persisted records | use-zustand | use-zod for stored-data validation; use-react-hook-form for drafts. |
| Persist preferences | use-zustand | use-zod for stored-data validation; use-tauri2 only for a native storage adapter. |
| Language selection | use-i18next | use-zustand if it owns the saved preference; use-mantine for RTL/theme integration. |
| New native command/event | use-tauri2 | use-specta only when typed generated bindings are part of the feature. |
| Rendering/routing/provider boundary | use-nextjs | Only the library whose provider or prerender behavior is changing. |
| Tool diagnostics | use-quality-tools | A framework/library skill when the failure concerns its API. |
| Unit/component test design and diagnosis | use-vitest | The skill for the tested component, state owner or runtime boundary when its contract changes. |
| Repository operation | use-git | Git is not a required step in ordinary code or documentation edits. |
| Firebase-backed feature | use-firebase | use-tanstack-query for application cache/mutations; RHF/Zod for drafts; use-nextjs/use-tauri2 when runtime boundaries change. |

## End-to-end edit/save flow

Items use a persisted Zustand store; Query remains available for asynchronous sources.
Validate the RHF draft with Zod, update the local store directly, and keep Query for
remote/native data. For asynchronous repository-backed data:

1. The repository, native command or real remote service supplies an accepted record.
2. Query owns that result and freshness. Normalize result-object errors into rejection
   for Query; distinguish unknown IPC failures from typed domain failures.
3. RHF creates a draft for the intended record identity. Do not overwrite dirty fields
   whenever Query refetches. Decide whether identity changes preserve or discard drafts.
4. Mantine presents inputs; adapters map value/checked/onChange/onBlur/ref/errors.
   Zod's input type models editable values; its output models the accepted submission.
5. RHF's resolver validates/transforms; the submit handler awaits mutateAsync and catches
   failure. Avoid a second mutation in an effect or an extra parse that applies a
   non-idempotent transform twice. The native boundary still validates its own inputs.
6. On success reconcile Query from the canonical response and deliberately update the
   form reset baseline. Preserve edits made during save or disable editing by design.
7. Map stable domain/field error codes to i18next messages. Keep persistent business
   data independent of the active language and preserve accessible control names.

## Persistence and lifecycle choices

- Zustand persistence needs a chosen storage adapter, version/migration, validation,
  merge/reset and hydration policy. Optional native storage plugins are not installed
  merely because Zustand is installed.
- Query persistence is a separate optional cache concern. Do not mirror its records
  into a persisted Zustand store to simulate a database or automatic synchronization.
- Select one writer for a language or color-scheme preference. If a Zustand preference
  feeds i18next or Mantine, integrate through one deliberate adapter rather than two
  independent storage systems continually overwriting each other.
- Client Components still prerender. Use deterministic initial snapshots and defer
  browser/native preferences until the supported runtime/hydration boundary.
- Events do not replay history, unlisten does not cancel work, and AbortSignal does not
  automatically cancel Rust commands. Define operation identity and cleanup explicitly.
- Each WebView owns its own JS state. Cross-window coherence needs actual native events
  or another deliberate synchronization mechanism, not just shared storage keys.

## Contract ownership and completion

Firebase is opt-in through public environment configuration; see the implemented
[Firebase integration](firebase.md) for services, session provider and authorization.
Firebase Auth owns credentials/session; Firebase data SDKs own configured offline
synchronization. Query adapters own the application result projection, with explicit
listener cleanup and identity-scoped keys. Do not mirror Firebase records or tokens
into Zustand. See [Firebase integration](../skills/use-firebase/references/integration.md).

If Specta is adopted, Rust/Specta owns command wire types. It is not currently
installed. Zod owns runtime parsing and form transformations;
do not maintain a competing handwritten TS wire interface or assume generated types
validate values. Check schema output assignability against generated inputs, and use
representative wire fixtures where runtime shapes differ (dates, integers, enums).

Follow the root verification rules for changed application code. Resource checks prove
links/structure, not integration correctness. For a cross-stack feature verify at least
its actual success, validation failure, operation failure and reload/identity-change
behavior where relevant. A source review does not prove every upstream API/example.
