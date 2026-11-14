# Integration with the Selected Application Stack

Sources: [Web setup](https://firebase.google.com/docs/web/setup),
[Firestore listeners](https://firebase.google.com/docs/firestore/query-data/listen),
[SQL Connect React](https://firebase.google.com/docs/sql-connect/web-sdk).
Project authority: [stack integration](../../../docs/stack-integration.md).

## Responsibilities

| Owner | Firebase integration |
| --- | --- |
| Firebase Auth | Credentials, token refresh and authoritative auth session. |
| Firebase data SDK | Transport, listeners, latency compensation and configured offline persistence. |
| TanStack Query | Application query/mutation results, freshness and canonical cache projection. |
| RHF + Zod | Draft values, form parsing and boundary validation. |
| Zustand | Shared client UI/preferences; not a second Firestore/Auth database. |
| Mantine / Lucide / i18next | Presentation, icons, translated errors and accessible labels. |
| Specta | Generated Rust IPC contracts only. SQL Connect generates its own connector types. |

## One-shot Query reads

Use keys including project/database/tenant/UID and query parameters. Enable private
queries only after Auth resolves. Return parsed DTOs, not live SDK references or
unchecked data. Snapshot absence should become null or an explicit domain failure,
not undefined query data. Classify permanent permission/validation errors so Query
does not retry them indefinitely. AbortSignal does not cancel SDK methods that do
not accept it; avoid claiming physical cancellation when only stale results are ignored.

## Live query adapter

Choose one subscription owner per identity/query with explicit cleanup/ref-counting.
It can project parsed snapshots into Query via setQueryData while a matching consumer
uses that cache. In this project keep Query as the accepted-result cache and make
the live-view adapter responsible for listener lifecycle and metadata. Do not also
create an independent polling query for the same canonical result by accident.
Define first snapshot, errors, stale/reconnect state and pending-write metadata.
setQueryData alone does not set Query's error state: expose listener failures through
the adapter contract. Query cannot clean up subscriptions it did not create/manage.

Generation-gate callbacks across account changes. Detach the old listener before
removing its cache so a late event cannot repopulate private data. Each WebView has
its own JS runtime; shared local preference storage is not realtime coordination.

## Save flow

RHF creates a draft from the accepted record; background snapshots must not overwrite
dirty fields. Zod validates/transforms once, then an awaited mutation calls the service.
Rules or trusted backend enforce authorization independently. On success reconcile
the accepted result and intentionally reset the draft baseline; on failure retain it.
Firebase local pending snapshots and Query optimistic updates need one coherent
policy, not duplicate temporary rows. Translate stable error codes through i18next.

## Generated and runtime contracts

Firestore converters and httpsCallable generic types do not validate data. Validate
stored documents, callable responses and imported files where the trust boundary
requires it. Map Timestamp/reference/sentinel values explicitly before JSON/IPC.
Do not hand-maintain duplicate connector or Rust types. Load companion skills only
when modifying their responsibility, keeping their source of truth intact.
