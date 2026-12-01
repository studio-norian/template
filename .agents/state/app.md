# Application State

Read when changing routes, UI composition, client state, persistence or library
ownership.

## Current

- Next.js App Router static export; Tauri embeds `out/`. No backend, runtime API
  route or Server Actions.
- Routes: Home, Items, Settings and not-found, with loading/error boundaries,
  light/dark themes and English/Spanish copy.
- Items: local CRUD/search with Zustand persisted to `localStorage`
  (`template.items`); no SQL or database.
- Preferences: separate persisted Zustand store for language/sidebar; theme is
  managed by Mantine.
- Forms: React Hook Form drafts plus Zod validation. UI: Mantine, Lucide, Motion
  and i18next.
- TanStack Query is configured for asynchronous data; no remote data source is
  active.
- Firebase is opt-in and separate; see [Firebase state](firebase.md).

## Limits

- Data is local-only and does not sync across devices.
- No SSR, runtime API routes, Server Actions or production backend.
- Items is the example feature; no product-specific domain is implemented.

## Verify

- Unit/component tests and four critical E2E journeys cover the current routes.
  See [quality state](quality.md).
