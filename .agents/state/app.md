# Application State

Read when changing routes, UI composition, client state, persistence, design
guidance or library ownership.

## Current

- Next.js App Router static export; Tauri embeds `out/`. No backend, runtime API
  route or Server Actions.
- `config/app.json` owns product identity, storage prefix, initial language and version. Active targets and integrations live in `config/capabilities.json`. View metadata in `config/views.json` drives navigation, critical journey validation and audits. Navigation, languages and keys live under `config/`. Locale resources are grouped by feature.
- The starter shell uses desktop navigation and a labeled mobile drawer. Product layouts own their navigation. Overlay headings remain inside the dialog without adding page banners.
- Static pages include content before hydration. Preferences restore on mount. If storage is unavailable, language and sidebar changes stay in memory and the next change retries persistence. Theme controls initially match the exported markup.
- Routes: Home, Items (Example only), Settings and not-found, with loading/error boundaries,
  light/dark themes and English/Spanish copy.
- Example only. Items uses local CRUD/search with Zustand persisted to `localStorage`
  (`<storagePrefix>.items`); no SQL or database.
- Optional push preferences are scoped to an installation and account. The sender is deployed separately.
- Preferences: separate persisted Zustand store for language/sidebar; theme is
  managed by Mantine. Reset removes the saved scheme and restores the product default.
- Small device-local lists can use `localCollection` in lib/platform/local-collection.ts. The owning feature defines the schema and update rules.
- Forms: React Hook Form drafts plus Zod validation. UI: Mantine, Lucide, Motion
  and i18next.
- Feedback: one `@mantine/notifications` root is mounted in `AppProviders`.
  `showToast` from `lib/notifications.ts` provides translated transient toasts;
  validation and storage failures stay visible inline instead of relying on them.
- Design guidance: `design-ui-ux` is the project UI/UX workflow; `how-design`
  owns design intent and review criteria; [UI patterns](../../docs/ui-patterns.md)
  maps them to Mantine patterns and `uiTokens` (`styles/theme.ts`),
  [content and UX guide](../../docs/content-and-ux.md) owns actors, flows, state
  coverage and copy style, and [design style profiles](../../docs/design-style.md)
  + `styles/style-profiles.ts` own the visual direction. Read the active profile from
  `config/design.json`. New projects default to `professional`. Eight product
  profiles and four legacy identifiers are supported. Mantine theme values and components own
  implementation. No external design-system MCP or packages are configured.
- TanStack Query is configured for asynchronous data; no remote data source is
  active.
- Firebase is opt-in and separate; see [Firebase state](firebase.md).

## Feedback

`AppProviders` mounts one `Notifications` root. From a client component, use
`showToast` from `lib/notifications.ts` for transient confirmation; it resolves
both locale keys and adds the semantic color, Lucide icon, translated close label
and timeout. Add matching `toast` keys under `lib/i18n/locales/{en,es}/common.json`.
Keep validation and storage failures inline; see the
[design-system rule](../rules/design-system.md).

## Limits

- Data is local-only and does not sync across devices.
- Toasts are in-app feedback only. The separate opt-in notifications module handles OS alerts.
- Design criteria are authoritative for intent, but do not replace browser
  verification or a real accessibility audit.
- No SSR, runtime API routes, Server Actions or production backend.
- Items is the example feature; no product-specific domain is implemented.

## Verify

- Unit/component tests and mode-specific critical E2E journeys cover the current routes.
  See [quality state](quality.md).
- `npm run check:agents` validates the local design skills' structure and links.
- `styles/brand.ts` injects the local theme after profile and design settings.
  Optional config/brand.json palette IDs select light and dark primitives from
  styles/palettes.css through semantic tokens in styles/tokens.css.
  The layout loads `styles/brand.css` last for product tokens.
  Component styles live in imported `*.module.css` modules.
  ESLint checks inline styles, tokens, copy, icons and motion in UI source. Critical E2E journeys
  assert no horizontal overflow and run axe WCAG/best-practice checks;
  `npm run ui:audit` captures mode-specific state/viewport/theme spacing, axe and screenshot results
  under ignored `.ui-audit/`. Style profiles are covered by theme/profile unit
  tests. Compare approved audit directories with `npm run ui:compare`. Review visual differences separately from the critical gate.
