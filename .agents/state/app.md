# Application State

Read when changing routes, UI composition, client state, persistence, design
guidance or library ownership.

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
- Feedback: one `@mantine/notifications` root is mounted in `AppProviders`.
  `showToast` from `lib/notifications.ts` provides translated transient toasts;
  validation and storage failures stay visible inline instead of relying on them.
- Design guidance: the local `how-design` skill is the authoritative source for
  design intent, visual criteria and review severity. Mantine, Lucide, Motion and
  i18next remain the implementation stack; Mantine theme values and components are
  the source of truth for tokens and behavior. No external design-system MCP or
  external design-system packages are configured.
- TanStack Query is configured for asynchronous data; no remote data source is
  active.
- Firebase is opt-in and separate; see [Firebase state](firebase.md).

## Feedback

`AppProviders` mounts one `Notifications` root. From a client component, use the
project helper for transient confirmation:

```tsx
import { showToast } from "@/lib/notifications";

showToast({
  titleKey: "toast.itemCreated.title",
  messageKey: "toast.itemCreated.message",
  values: { title },
  tone: "success",
});
```

The helper resolves both locale keys, adds the semantic color, Lucide icon,
translated close-button label and timeout. Add matching keys under `toast` in
`lib/i18n/locales/en/common.json` and `lib/i18n/locales/es/common.json`. Keep
validation and storage failures inline; see the
[design-system rule](../rules/design-system.md).

## Limits

- Data is local-only and does not sync across devices.
- Toasts are in-app feedback only; no OS-level notification integration is
  configured.
- Design criteria are authoritative for intent, but do not replace browser
  verification or a real accessibility audit.
- No SSR, runtime API routes, Server Actions or production backend.
- Items is the example feature; no product-specific domain is implemented.

## Verify

- Unit/component tests and four critical E2E journeys cover the current routes.
  See [quality state](quality.md).
- `npm run check:agents` validates the local design skill's structure and links;
  no automated visual-conformance check exists.
