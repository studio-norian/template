# Starter reference

Run commands from the repository root. Start with the [quick start](../README.md).

## Grow a product

For a single workspace, replace [Home](../features/home/components/home-view.tsx) in the generated product. Update navigation.json in each locale and extend the existing [Home journey](../testing/e2e/app.spec.ts). For small local collections, [the storage adapter](../lib/platform/local-collection.ts) validates reads and writes against your Zod array schema. It has no cross-device synchronization or cross-tab locking.

In an existing product, run `npm run project:info` and check [registered views](../config/views.json). Preview a new one with the following command, then remove --dry-run to write.

```sh
npm run feature:add -- --name customers --title-en Customers --title-es Clientes --navigation --persistence local --dry-run
```

Local persistence includes the form. For temporary records use --form alone. For a plain page omit both options. Adapt the generated copy and tests, publish stable symbols through `public.ts` and run `npm run check:all`.

Edit `config/views.json` for route metadata and journey ownership. Use `route` for a dynamic page pattern and `path` for a concrete audit URL. Omit the icon for internal pages. Each journey title starts with the registered test prefix and a colon. Run `npm run i18n:generate` after adding message groups or changing views. It owns the locale indexes and navigation.

Configure `config/brand.json` with the short name, description, scheme, logo visibility and Mantine theme overrides such as primaryColor, colors, defaultRadius and fontFamily. Inject typed palettes in `styles/brand.ts` and [product tokens](../docs/design-style.md#product-theme) in `styles/brand.css`. Replace the square icon and both logos in `public/brand/`. Use `npm run brand:check` before regenerating icons. Keep product providers and native commands in the local extensions described in [template updates](../docs/template-updates.md#profile-aware-updates).

Review `npm run example:remove` before using its write flag. It requires the generated snapshot and stops on changed example files. Preserve any local records separately. For later changes use `project:rename`, `project:version`, `platform:add` or `module:add` with the options in the [command guide](../.agents/commands.md). Firebase adoption needs a trusted matching source checkout. Activation changes dependencies and runs validation. Start from a clean branch and inspect remaining changes if installation or verification fails.

**Every product builds for web, desktop, Android and iOS.** Run `npm run web:build`, `npm run desktop:build`, `npm run android:build` or `npm run ios:build` on a supported host with the required SDKs and signing setup. No profile change or starter checkout is required. Use `npm run platform:add -- --target android` to include native checks in a web validation profile.

Products keep skill entry points and indexes locally. Read a detailed offline topic with `npm run --silent skill:read -- use-git/references/remotes.md`. Edit distributed references in the original starter.

## Optional notifications

Use `--notifications` during project creation. In an existing project, first [upgrade the template](../docs/template-updates.md#upgrade-to-v040-template) if necessary. Then preview and activate the module.

```sh
npm run module:add -- --name notifications --dry-run
npm run module:add -- --name notifications
npm run test:notifications
```

All targets can build without provider credentials. Set `NEXT_PUBLIC_PUSH_ENABLED=true` and rebuild to display the Settings controls. Try a local notification before configuring the [sender and platform credentials](../docs/notifications.md). Remote delivery requires a deployed sender and a device opt-in.

## Firebase (optional)

This section applies when the full Firebase module is enabled in `config/capabilities.json`. Notifications alone can install the SDK without the session provider or rules. The pinned CLI downloads on first use.

Firebase Auth, Firestore, Storage, callable Functions and optional Realtime Database
clients are wired through `FirebaseProvider`. To activate, copy `.env.example` to
`.env.local`, fill your Firebase Web app values and set `NEXT_PUBLIC_FIREBASE_ENABLED=true`.
Use `useFirebase()` for session state and `getFirebaseClient()` for SDK services.

Enable Email/Password Auth and create the desired databases/bucket in Firebase first.
Public environment variables identify the project; **permissions come from deployed
Security Rules**, not env flags. The included rules restrict data/files to each user's
UID namespace. Deploy them explicitly to your project after reviewing existing rules.

See [Firebase setup and usage](../.agents/state/firebase.md) for exact paths, auth
helpers, emulator values and Tauri limitations; deployment commands live in the
[command inventory](../.agents/commands.md#firebase). `npm run firebase:emulators` starts
local Auth, Firestore, Storage and RTDB services; it does not start a Functions backend.
`npm run test:firebase:rules` checks real allowed/denied client access (Java 21+
required). Items/preferences remain local until a feature adopts Firebase.

## Testing builds

Native build commands default to **debug mode**. Copy `.env.example` to
`.env.local` for Firebase, SDK paths and signing inputs. Use `npm run native -- list`
for all architecture targets and `npm run native -- doctor <target>` to check basic
prerequisites. Explicit `--release` builds connect your signing credentials.

| Platform                       | Command                             |
| ------------------------------ | ----------------------------------- |
| macOS                          | `npm run build:macos`               |
| macOS Intel + Apple Silicon    | `npm run build:macos:universal`     |
| Windows                        | `npm run build:windows`             |
| Linux                          | `npm run build:linux`               |
| Android APK                    | `npm run build:android:debug`       |
| iOS simulator on Apple Silicon | `npm run build:ios:simulator`       |
| iOS simulator on Intel         | `npm run build:ios:simulator:intel` |
| iOS device                     | `npm run build:ios:device`          |

Build desktop packages on the matching OS; iOS requires macOS. Android APKs use a
development key, macOS uses ad-hoc signing, and iOS devices need your Apple
development signing setup. Windows/Linux testing packages are unsigned.

Typical output folders:

- Web: `out/`
- Desktop: `src-tauri/target/[target-triple/]debug/bundle/`
- Android: `src-tauri/gen/android/app/build/outputs/apk/`
- iOS: `src-tauri/gen/apple/build/`

See [native state](../.agents/state/native.md) for targets, minimum platform versions,
build/signing limits and verification gaps. Identity synchronization and build
commands are in the
[command inventory](../.agents/commands.md#native-development-and-initialization).
Compilation and runtime on other hosts still require their SDKs and verification.

## Local commits and continuous integration

Install hooks once per clone. The gate checks the project, tests, formatting, types, active Rust targets and one Chromium journey per view against a fresh export. Failures and warnings block commits. Stop the local dev server first. Set a distinct E2E_PORT for concurrent checkouts (default 4183).

- **Single commit** — Stage all intended files. Keep unrelated work separate. The hook runs the gate and records `Local-Validation`. Use a message such as `feat: add search`.
- **Multiple commits** — Stage the complete change set, run `npm run validate:batch`, then unstage and commit the subsets. Only the final tree receives the receipt. Revalidate after edits or cancel with `npm run validate:batch -- --cancel`.
- **CI** — GitHub verifies the receipt against the resulting tree. Missing or mismatched receipts trigger `check:ci` without browser tests. The starter also [validates products before publication](../docs/template-updates.md#release-a-template-version). Full browser and package builds remain manual.

See [quality checks](../.agents/state/quality.md), [receipt policy](../.agents/adr/0002-critical-e2e-local-gate.md) and [batch rules](../.agents/adr/0003-batch-local-validation.md). Require the Validate check in branch rules to enforce it before merging.

## Where things live

| Path                  | What to put there                                       |
| --------------------- | ------------------------------------------------------- |
| `app/`                | Routes, layouts, loading/error screens and global CSS   |
| `features/`           | Feature components, schemas and stores                  |
| `components/`         | Shared UI and navigation                                |
| `lib/`                | Translations, Query setup and utilities                 |
| `providers/`          | App providers and startup                               |
| `stores/`             | Shared preferences                                      |
| `styles/`             | Mantine theme                                           |
| `src-tauri/`          | Native app, platform settings and icons                 |
| `src-tauri/gen/`      | Android/iOS projects and generated schemas              |
| `docs/`               | Product and domain knowledge, not implementation status |
| `template-sync.json`  | Template sync ownership manifest                        |
| `.agents/state/`      | Brief current state, one Markdown file per system       |
| `.agents/commands.md` | Complete npm command inventory                          |
| `.agents/`            | Agent rules, skills and decisions                       |

## How data and UI work

- **Mantine + Lucide:** UI components, icons and in-app toast feedback. Motion is
  available for animations; the local `how-design` skill provides visual design
  guidance.
- **React Hook Form + Zod:** forms and validation.
- **Zustand + localStorage:** Items and preferences, in both browser and native apps.
- **TanStack Query:** ready for asynchronous data when a feature needs it.
- **i18next:** English and Spanish resources in `lib/i18n/locales/`.

Log and Opener are installed. SQLite is optional. **Items does not
use SQLite**, and data does not sync between devices.

Next.js exports static files; Tauri embeds them. There is no bundled Next.js server,
runtime API route or Server Action. Keep interactive code in client components and
use the platform adapters when accessing native features.

## Before starting a product

Confirm the release baseline and product identity. Use `npm run project:rename` for a coordinated rename. Before distribution, replace demo assets, check service configuration and test signed builds on [target devices](../.agents/state/native.md#current-verification-status).

## Product design

Use [design-ui-ux](../.agents/skills/design-ui-ux/SKILL.md) for the workflow and [how-design](../.agents/skills/how-design/SKILL.md) for review criteria. Mantine owns components and theme tokens.

Choose one of the [visual profiles](../docs/design-style.md) with `--profile professional` during generation. Edit config/design.json in the product. See [Norian](../docs/norian-design.md) for the visual and accessibility contract. Use CSS Modules and semantic variables. Run `npm run lint:css` and `npm run ui:audit`. Compare reviewed captures with `npm run ui:compare -- BASELINE CURRENT`. Use `npm run design:score` to print the evidence rubric template.

In the starter, `npm run catalog` opens Storybook on port 6006. Run `npm run catalog:build` to create an independent static reference in .ui-audit/catalog. The catalog and its direct Storybook dependencies are excluded from generated products.

## Updating a derived project

For projects created before v0.4.0-template, use the [external updater for the first migration](../docs/template-updates.md#upgrade-to-v040-template). Each validated push to the original template's main branch publishes a version tag. Product versions stay independent.

Start with `npm run template:status` on a clean branch. Preview the selected release with `npm run template:plan -- --to TAG` and `npm run template:diff -- --to TAG`. Review local protections in `.template/overrides.json` and trust the target before running `npm run template:apply -- --to TAG --plan-id HASH`. The updater verifies a separate candidate before staging any product changes.

See [template updates](../docs/template-updates.md) for release ownership, legacy bootstrap, group selection, conflict resolution and rollback.

## Agent and product checks

Run `npm run agent:context -- --task "Crear un módulo de pedidos"` to see the configured platforms, visible features, shared patterns, recommended skills, acceptance criteria and available checks. Use `agent:verify` with the same arguments to run those checks. Inspect the suggested commands first because UI audits build a static export. Context selection uses Spanish and English keywords. Confirm the task owner in AGENTS.md and review the manual evidence separately.

The following tools are specific to a starter checkout.

- `npm run agent:eval` tests skill routing locally. The optional `-- --live --case dashboard` sends selected source and guidance to a configured Codex session for a billed, read-only planning exercise. Inspect the inputs for confidential information first. The report under `.ui-audit` records elapsed time, token usage when available, command failures, observed skill reads and missing terms. Review real responses separately before changing instructions.
- `npm run catalog:mcp` exposes Storybook tools at `http://127.0.0.1:6006/mcp` during development. Connect only trusted local clients. The ordinary catalog keeps MCP disabled.
- `npm run test:visual` compares light and dark Chromium captures on the same OS. Review changes before accepting new references with `-- --update-snapshots`. macOS references are included. Each additional OS needs its own reviewed set. Keep the same fonts and Playwright version.
- `npm run test:api` exercises a sample Zod repository against MSW. `npm run test:coverage` measures the unit suite. `npm run test:performance` limits initial script tags to 500 KiB gzip per route and median time to a visible heading to two seconds over five fresh contexts. These local thresholds exclude deferred chunks and device startup.
- `npm run test:device -- ios` checks an already installed English starter on a booted simulator with Xcode Vision OCR. Use `-- mobile DEVICE` with Maestro for navigation or `-- desktop BINARY` with a running tauri-driver on Windows or Linux. Use dedicated test devices.
- `npm run check:unused` is advisory. Review conditional plugins, generator inputs and public exports before removing anything. Renovate requires repository installation and dashboard approval for major updates. Automatic merging is disabled.

## Browser coverage

Use the same four Chromium journeys as the critical gate. Install the optional
reporter outside the application dependency graph once with
`npm install --prefix .ui-audit/tools --ignore-scripts --no-audit --no-fund monocart-coverage-reports@3.3.2`.
Then run `npm run test:coverage:e2e`. COVERAGE_TOOLS can point to an existing
reporter installation root. Read .ui-audit/e2e-coverage/index.html locally.

The temporary build generates browser source maps and records V8 ranges before
reloads. It measures application code mapped from downloaded client chunks.
Server-only files, dependencies and optional chunks never loaded by the browser
are outside that scope. Unit coverage includes unexecuted application sources.
Compare line percentages within each suite, never add them together.
