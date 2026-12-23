# Architecture Rules

## Scope
Read before changing code, dependencies, or application configuration.

## Rules
- Keep Tauri on major version 2. Additional libraries, styling frameworks,
  testing tools, and services require a user decision.
- Static export writes `out/`; Tauri embeds it without a Next.js server. Do not
  introduce SSR, Server Actions, runtime API routes, or server image optimization.
- Use client components for interaction; never call native APIs during
  prerendering or assume they exist in a normal browser.
- Before architectural changes, apply `.agents/rules/adr.md` and consult only
  relevant accepted records from the root ADR index.
- Import features across boundaries through public.ts, public.tsx or public-types.ts. Shared infrastructure must remain independent of features. Keep runtime imports acyclic.
- Add product providers in providers/product-providers.tsx and native handlers in src-tauri/src/product.rs. Keep brand settings and view registration in config/.
