# Next.js + Tauri Template

A frontend starter for web, desktop and mobile apps. Built with Next.js, React,
TypeScript and Tauri 2. No backend server is required.

The starter checkout shows Example with Home, Items and Settings pages, light/dark themes, English/Spanish,
validated forms, local persistence, and loading/error/404 screens.

## Get started

Install **Node.js 24.15+** (24.x baseline; `package.json` also allows 26+) and npm.
For native apps and commit checks, also install Rust, Clippy, rustfmt and the
[Tauri prerequisites for your OS](https://v2.tauri.app/start/prerequisites/).

```sh
npm ci
npm run hooks:install
npm run web:dev
```

Open **http://127.0.0.1:3000**. Start with `app/(workspace)/page.tsx` or the example
feature in `features/items/`.

Enable hooks once per clone. After dependency changes, run `npm ci` again.

## Create a product

For the default universal profile, install Rust, Clippy, rustfmt, the host prerequisites
and Playwright Chromium (`npx playwright install chromium`). Run
`npm run project:init` for three prompts covering name, language and advanced options. The default Clean project derives its slug and a provisional identifier from the name. Replace `com.example.*` before publication. For example, preview a new project with `npm run project:init -- --name "Blue Sky" --validation quick --dry-run`. Override any defaults directly.

```sh
npm run project:init -- --name "Blue Sky" --slug blue-sky --identifier io.blue.sky --language es --version 1.2.3 --platforms web,android --out ../blue-sky
```

Clean includes Home and Settings. Use `--mode example` to include Items, its
translations and tests. Add `--notifications` for optional device alerts,
`--firebase` for the full client, provider and rules, or
`--sqlite` for the native plugin. SQLite requires a native target. Choose `--validation full` (default) for Rust checks or `--validation quick` to skip them during web development. The initializer validates a temporary project before moving it into the new folder. Failed module activation restores source files and lockfiles. Run `npm ci` to reset installed dependencies if needed. Every profile includes the Tauri CLI and all native sources. Legacy `--platforms` presets include `web`, `desktop`, `mobile` and `universal` (default). Node, npm, Git and Playwright Chromium are required for all profiles.

Choose a new directory. The generator copies only the reviewed files in `starter/distribution.json`, creates a Git
repository, installs dependencies and hooks, and runs `npm run check:all`.
If validation fails, the generator removes its temporary folder. Check the console output before retrying. A clean release checkout records its
tag in `.template-sync.json`. A modified source records the commit with a null
version until you verify the baseline. Use a published tag for repeatable starts.

Product settings live in `config/app.json`. See `config/views.json`,
`config/storage.ts` and `config/languages.ts` for routes, storage keys and
supported languages. Locale files live under `lib/i18n/locales/<language>/`.
Review staged paths and run `npm run project:inventory -- --write` after adding or retiring distributable files. Check the inventory diff before release.
Use `npm run test:starter` from the source checkout to exercise both modes.

## Grow a product

Inspect the installed capabilities with `npm run project:info`. Check setup with `npm run doctor` or include SDK checks with `npm run doctor -- --target android`. Preview the first feature before writing it.

```sh
npm run feature:add -- --name customers --title-es Clientes --navigation --form --persistence local --dry-run
npm run feature:add -- --name customers --title-es Clientes --navigation --form --persistence local
npm run check:all
```

The generated form submits a name and retains records locally. Omit persistence for an in-memory form, or omit both options for a minimal view. Replace sample copy in every locale. Generated features publish through `public.ts`. Keep data contracts and query keys inside their feature. Never store secrets or sensitive records in this sample storage.

Edit `config/views.json` for route metadata and journey ownership. Use `route` for a dynamic page pattern and `path` for a concrete audit URL. Omit the icon for internal pages. Each journey title starts with the registered test prefix and a colon. Run `npm run i18n:generate` after adding message groups or changing views. It owns the locale indexes and navigation.

Configure `config/brand.json` with the short name, description, scheme, logo visibility and Mantine theme overrides such as primaryColor, colors, defaultRadius and fontFamily. Replace the square icon and both logos in `public/brand/`. Use `npm run brand:check` before regenerating icons. Keep product providers and native commands in the local extensions described in [template updates](docs/template-updates.md#profile-aware-updates).

Review `npm run example:remove` before using its write flag. It requires the generated snapshot and stops on changed example files. Preserve any local records separately. For later changes use `project:rename`, `project:version`, `platform:add` or `module:add` with the options in the [command guide](.agents/commands.md). Firebase adoption needs a trusted matching source checkout. Activation changes dependencies and runs validation. Start from a clean branch and inspect remaining changes if installation or verification fails.

**Every product builds for web, desktop, Android and iOS.** Run `npm run web:build`, `npm run desktop:build`, `npm run android:build` or `npm run ios:build` on a supported host with the required SDKs and signing setup. No profile change or starter checkout is required. Use `npm run platform:add -- --target android` to include native checks in a web validation profile.

Products keep skill entry points and indexes locally. Read a detailed offline topic with `npm run --silent skill:read -- use-git/references/remotes.md`. Edit distributed references in the original starter.

## Optional notifications

Use `--notifications` during project creation. In an existing project, first [upgrade the template](docs/template-updates.md#upgrade-to-v040-template) if necessary. Then preview and activate the module.

```sh
npm run module:add -- --name notifications --dry-run
npm run module:add -- --name notifications
npm run test:notifications
```

All targets can build without provider credentials. Set `NEXT_PUBLIC_PUSH_ENABLED=true` and rebuild to display the Settings controls. Try a local notification before configuring the [sender and platform credentials](docs/notifications.md). Remote delivery requires a deployed sender and a device opt-in.

## Daily commands

| Task                        | Command                   |
| --------------------------- | ------------------------- |
| Check local setup           | `npm run doctor`          |
| Develop in the browser      | `npm run dev`             |
| Run unit tests              | `npm test`                |
| Run the complete local gate | `npm run check`           |
| Export the app              | `npm run build`           |
| Preview the export          | `npm run web:preview`     |
| Preview a product update    | `npm run template:update` |

Use `feature:add`, `module:add` and `platform:add` to extend a product. See the [command guide](.agents/commands.md) for options, native development and maintenance. Review the update plan before using `template:apply`.

Web preview serves the existing `out/` folder at **http://127.0.0.1:4173**.
Build first and rebuild after changes. To use another port:
`npm run web:preview -- --port 4174`.

Native development commands start the frontend automatically. Mobile development
needs the platform SDKs and Rust targets. Android/iOS project files are already
included; normal setup does not require running init again.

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

See [Firebase setup and usage](.agents/state/firebase.md) for exact paths, auth
helpers, emulator values and Tauri limitations; deployment commands live in the
[command inventory](.agents/commands.md#firebase). `npm run firebase:emulators` starts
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

See [native state](.agents/state/native.md) for targets, minimum platform versions,
build/signing limits and verification gaps. Identity synchronization and build
commands are in the
[command inventory](.agents/commands.md#native-development-and-initialization).
Compilation and runtime on other hosts still require their SDKs and verification.

## Local commits and continuous integration

The local gate runs project/documentation validators, tooling and unit/component tests,
formatting, lint, TypeScript, Rust and four critical Chromium E2E journeys (one per view)
once per single commit or once per validated batch.
Install Chromium once with `npx playwright install chromium`.
**Any failed check or warning blocks the commit.**
The shared validation runner reports every check and rejects warning diagnostics
even when the tool exits successfully. ESLint also rejects unused disable comments.

The local E2E step builds a fresh static export and uses port 4183 by default. Set
`E2E_PORT` to an available port for concurrent runs or worktrees; each run must use a
distinct port and must not share another checkout's export/preview. Stop this checkout's
dev server before the gate. Native packaging and unrelated builds remain explicit tasks.
CI uses `npm run check:ci`, which excludes E2E/export; the full browser matrix stays in
the manual Browser E2E workflow. Type-checking generates Next.js
declarations; Clippy may write compilation caches. CI matches the receipt against the
final commit/PR merge tree; intermediate commits do not need their own trailers.

For a single commit, stage all intended changes; the hook runs the gate and attaches
`Local-Validation`. For multiple cohesive commits, stage the complete change set and run
`npm run validate:batch` once. It runs the gate on the final tree; then unstage, commit
the subsets, and the final commit receives `Local-Validation`. Intermediate commits reuse
the batch receipt and must contain only content that survives unchanged into the final
tree. Rerun `npm run validate:batch` after any file change or cancel with
`npm run validate:batch -- --cancel`.

The hook rejects unrelated unstaged and non-ignored untracked files so it checks exactly
what will be committed; in a batch, the remaining staged and unstaged changes must
reconstruct the validated final tree. It never stages or stashes files for you. Keep
unrelated work aside and fix failures before retrying.

When checks pass, the final commit receives a `Local-Validation` mark; intermediate
batch commits do not. Keep that mark: GitHub uses it to avoid repeating expensive checks
on identical content.

- **PRs and pushes to `main`:** GitHub checks the mark against the resulting code.
  If it is missing or does not match, GitHub runs the non-E2E CI profile.
- **Template pushes to main** also run the [versioning job](docs/template-updates.md#release-a-template-version) after validation. Generated apps keep their own release process.
- **Manual CI run:** always runs that CI profile, including Linux Rust verification.
- **Manual Browser E2E run:** runs the same four journeys on all three browser engines.
- **Manual “Build testing packages” run:** builds the platforms you select and
  saves downloadable artifacts for seven days. It never runs automatically on commits.

This saves GitHub minutes by trusting local checks for a solo-developer workflow.
The lightweight mark check still uses some runner time. See
[ADR-0002](.agents/adr/0002-critical-e2e-local-gate.md) and
[ADR-0003](.agents/adr/0003-batch-local-validation.md) for the local-first and batch
reasoning. Agents must not bypass hooks or fabricate marks.

Use commit messages such as `feat: add search` or `fix: restore settings` (no scope).
The `commit-msg` hook enforces this format. See [validator coverage](.agents/state/quality.md)
for individual checks and their limits.
To enforce checks before merging, require PRs and the `Validate` check in GitHub
branch rules, where your plan supports them.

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

## Design guidance skill

The template includes the local `how-design` skill in `.agents/skills/how-design/`.
It is the authoritative source for design intent and review criteria: hierarchy,
spacing logic, typography roles, color roles, depth, imagery, states and finishing
decisions, with an audit playbook and component recipes.

Mantine remains the implementation source of truth for tokens, components and
runtime behavior. Use the project's Mantine theme and CSS variables; do not add a
parallel design system or external component packages. The ownership matrix and
change process are in the
[design system contract](.agents/skills/how-design/references/design-system-contract.md).
No external MCP or network connection is required for design guidance. For
UI changes, apply the skill's audit playbook and record the evidence and any
verification limits.

## Before starting a product

1. Replace any Example pages with your product features.
2. Update icons and store metadata. To rename the app, use
   `npm run native:identity -- --name "My App" --identifier com.company.myapp --write`.
3. Verify your source baseline before syncing changes.
4. Add automated tests for your main user flows.
5. Build, install and test on each target platform.

See [native verification](.agents/state/native.md#current-verification-status) for tested versions, platforms and device coverage. Test delivery with your own providers and signed apps before distribution.
Firebase cloud resources and deployed rules still need project-specific setup.
Run `npm run test:unit` once or `npm run test:unit:watch` while developing.
Tests cover Items CRUD/recovery, preferences, keyboard/form accessibility, platform
adapter contracts and Firebase. Native bridges are mocked.
Run `npm run test:e2e:install` once, then `npm run test:e2e` for Playwright browser
tests against a fresh static export (Chromium, Firefox and WebKit). The manual
**Browser E2E** workflow runs the same suite; use `npm run test:e2e:report` for results.
See [quality state](.agents/state/quality.md) for test placement and helpers.

## Product design

Choose one of the [visual profiles](docs/design-style.md) with `--profile professional` during generation. Edit config/design.json in the product. See [Norian](docs/norian-design.md) for the visual and accessibility contract. Use CSS Modules and semantic variables. Run `npm run lint:css` and `npm run ui:audit`. Compare reviewed captures with `npm run ui:compare -- BASELINE CURRENT`. Use `npm run design:score` to print the evidence rubric template.

In the starter, `npm run catalog` opens Storybook on port 6006. Run `npm run catalog:build` to create an independent static reference in .ui-audit/catalog. The catalog and its direct Storybook dependencies are excluded from generated products.

## Updating a derived project

For projects created before v0.4.0-template, use the [external updater for the first migration](docs/template-updates.md#upgrade-to-v040-template). Each validated push to the original template's main branch publishes a version tag. Product versions stay independent.

Start with `npm run template:status` on a clean branch. Preview the selected release with `npm run template:plan -- --to TAG` and `npm run template:diff -- --to TAG`. Review local protections in `.template/overrides.json` and trust the target before running `npm run template:apply -- --to TAG --plan-id HASH`. The updater verifies a separate candidate before staging any product changes.

See [template updates](docs/template-updates.md) for release ownership, legacy bootstrap, group selection, conflict resolution and rollback.

## More detail

- [Application architecture, state and stack](.agents/state/app.md)
- [Native platforms, builds and signing](.agents/state/native.md)
- [Firebase setup, APIs and authorization](.agents/state/firebase.md)
- [Quality, tests, validators and toolchain](.agents/state/quality.md)
- [Template releases and derived-project sync](docs/template-updates.md)
- [Product documentation](docs/README.md)
- [Agent instructions and skills index](AGENTS.md)

Project documentation is kept in English. This README is the quick human guide;
`AGENTS.md` routes agents to the current state and product knowledge they need.
