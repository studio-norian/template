# Setup and Project Structure

Sources: [installation](https://nextjs.org/docs/app/getting-started/installation),
[structure](https://nextjs.org/docs/app/getting-started/project-structure),
[TypeScript](https://nextjs.org/docs/app/api-reference/config/typescript).

## Establish the environment

1. Read manifests and the package-manager lockfile; inspect the installed versions.
2. Identify `app/`, `src/app/`, `pages/`, or `src/pages/` and existing script names.
3. Inspect Node requirements, aliases, config plugins, output mode, and cache flags.
4. Reuse the existing app. Use `create-next-app` only for a requested new application
   in a new intended directory; select flags matching the user's decisions.
5. Read the installed CLI help before assuming defaults. Next.js 16 uses Turbopack
   by default; current recommended new-app defaults differ from earlier 16 releases.

Next.js 16 requires Node 20.9+ and TypeScript 5.1+; the starter uses newer versions
recorded in root context. App Router uses framework-integrated React canary features;
Pages Router follows the installed React package. Do not mix unsupported React versions.

## Directory responsibilities

- `app` defines route segments and special files; colocated ordinary files are not
  routes until exposed by `page` or `route`. `_private` folders opt out of routing.
- `pages` uses file-based routes; reserve `_app`, `_document`, `_error`, and `api`.
- `public` serves files from root-relative URLs; `public/logo.svg` is `/logo.svg`.
- Keep config, environment files, lockfiles, and scripts at the project root even
  with `src/`. Do not create both root and `src` copies of the same router casually.
- `.next` and `out` are generated artifacts, not places for source changes.

Use existing organization: route-local UI near its route, shared code in existing
shared directories. Route groups organize without changing URLs; avoid URL collisions.
Do not introduce a new component library or styling system to scaffold one page.

## TypeScript and commands

Keep `next-env.d.ts` generated, and preserve the Next.js TypeScript plugin and
generated route-type includes. `next typegen` generates route helpers without a
full build; `PageProps`, `LayoutProps`, and `RouteContext` are generated global types.
Do not hand-edit generated declarations to silence a mismatch.

Run existing npm scripts from the application root. Typical Next commands are
`next dev`, `next build`, and `next start`; `start` serves a server build, not `out/`.
`next lint` and `next export` are removed. Use the configured lint tool separately
and `output: 'export'` plus build for static export. This starter uses `npm run lint`
for ESLint; use Vitest for components and Playwright for exported pages. See `use-quality-tools` for
the quality-check workflow.

Verify a new route with a direct visit and navigation from another route. Confirm
configuration changes survive a server restart; HMR is not proof that config reloaded.
