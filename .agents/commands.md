# Project Commands

Complete inventory of `package.json` scripts. Run from the repository root; pass
extra arguments after `--`. `package.json` owns the executable definitions.
Maintain this inventory as required by the [core rules](rules/core.md).

## Setup and web

| Command | Purpose / requirements |
| --- | --- |
| `npm run check` | Alias of `check:all`. Full local gate with optional product E2E and active Rust checks. |
| `npm run test` | Alias of `test:unit`. Run Vitest with installed dependencies. |
| `npm run doctor` | Alias of `project:doctor`. Pass -- --target android or another native target for SDK checks. Read-only checks with installed dependencies. |
| `npm run template:update` | Alias of `template:plan`. Preview only, requires a Git product and accessible release. For older updaters see the [first migration](../docs/template-updates.md#upgrade-to-v040-template). Review and use template:apply separately. |
| `npm run skill:read` | Print one offline reference with Node using -- use-git/references/remotes.md. Works with source files and the compact archive. |
| `npm run example:remove` | Generated Example only. Preview removal, pass -- --write to replace unmodified demo files with Clean. Requires installed dependencies and matching snapshot. --dry-run forces preview. |
| `npm run project:doctor` | Inspect Git, npm, Node, selected Rust tools, identity, modules, enabled push configuration, translation registry, design options, brand, dependency lock and optional --target SDK. Read-only. Requires installed dependencies. |
| `npm run project:info` | Show daily commands, local identity, validation, capabilities and separate product and read-only template versions. Read-only. Requires installed dependencies. |
| `npm run project:configure` | List built-in themes with --list-palettes. Set --name, --identifier, --profile, --palette (default restores the profile), --accent or --scheme (auto, light, dark) together. Requires dependencies. Preview with --dry-run. Writes only selected settings and synchronized identity files. |
| `npm run project:rename` | Pass -- --name <name> and/or --identifier <id> to update app and native identity. Requires installed dependencies. Use --dry-run to preview writes. |
| `npm run project:version` | Pass -- --bump patch (or minor or major) or -- --set 1.2.3 to align application, Apple, npm and Cargo versions. Requires installed dependencies. Use --dry-run to preview writes. |
| `npm run project:sync-config` | Synchronize identity from config/app.json across manifests and native files. Requires installed dependencies. Use --dry-run to preview writes. |
| `npm run i18n:generate` | Regenerate navigation and locale indexes from views and messages. Requires installed dependencies. Overwrites generated files. Pass -- --dry-run to preview. |
| `npm run i18n:check` | Validate translations, generated indexes, routes and journey coverage with installed dependencies. Read-only. |
| `npm run feature:add` | Scaffold a static view, locales, public entry and optional form. Add --e2e for a product journey. Requires installed dependencies. Pass -- --name customers [--route clients] [--title-es Clientes] [--title-en Customers] [--navigation] [--form] [--persistence local] [--dry-run]. |
| `npm run module:add` | Enable -- --name motion (optional animations), --name notifications (requires Rust and npm, includes Firebase messaging and auth SDK), --name sqlite (native) or --name firebase --source <trusted matching starter>. Use --dry-run for preview. Updates files, installs npm dependencies, validates with applicable toolchains. A failed check restores sources and locks. Use npm ci to refresh installed dependencies if needed. |
| `npm run platform:add` | Add a validation target with -- --target android, ios, linux, windows, macos or web. Use --dry-run for preview. Refreshes locks and validates with applicable Rust tools. All build targets are available before this command. |
| `npm run brand:check` | Check local brand settings, logo markup and PNG dimensions with installed dependencies. Read-only. |
| `npm run brand:icons` | Replace web icon from public/brand/icon.png and generate Tauri icons with the installed native CLI. Pass -- --dry-run to preview. Inspect generated assets before packaging. |
| `npm run project:init [-- --name <name> --slug <slug> --identifier <id> --out <new-folder> --profile professional --palette nord]` | Generate a new Git project with hooks and one full check. Requires Git and installed dependencies. Use --validation quick for web or full (default) with Rust. Without arguments choose a name, language and quick (default), full or advanced setup. --name derives a slug and provisional ID. Add --feature contacts [--title-es Contactos] [--title-en Contacts] for a navigable form with local storage. --dry-run previews without writing. Optional --language en\|es, --mode clean\|example, --version, --firebase, --notifications and --sqlite (native). Use legacy --platforms web,android instead of --validation for specific targets. |
| `npm ci` | Install locked dependencies; requires Node.js/npm and replaces `node_modules/`. |
| `npm run hooks:install` | Enable versioned Git hooks for this checkout; changes local Git configuration. |
| `npm run dev` | Start Next.js on loopback. Prefer --port, PORT or 3000 in that order. Print the selected URL and fall back when busy. Pass -- --strict to require the preferred port. |
| `npm run web:dev` | Alias of `dev`, with argument forwarding and automatic port selection. |
| `npm run build` | Compile and export the web app to `.next/` and `out/`. |
| `npm run web:build` | Alias of `build`, with argument forwarding. |
| `npm run build:web` | Equivalent to `build`; retained for build workflows. |
| `npm run web:preview` | Serve existing `out/` on loopback. Build first. Prefer 4173 or `-- --port <port>` and retry occupied ports unless --strict is passed. |

## Validation and formatting

Checks do not intentionally rewrite source files. Type-checking generates Next.js
declarations; checkers may write caches. Product E2E specs trigger a local web export; CI/quality profiles do not. No check packages native apps.
Fix/format commands below modify source files.

| Command | Purpose / requirements |
| --- | --- |
| `npm run check:all` | Complete local gate: agent/project validators, validation and template sync regressions, unit/component tests, formatting, lint, types, applicable Rust checks and any product E2E. Requires Node/npm, Git and applicable native toolchains. Only product suites need Chromium and a free E2E port (prefer 4183 with automatic fallback; set `E2E_PORT` to isolate concurrent runs). E2E builds a fresh static export and writes browser reports. Any failed check or warning blocks success; no native packaging. |
| `npm run check:ci` | Receipt-aware hosted profile: same checks as `check:all` except critical E2E. Requires Node/npm, Git and native toolchains; writes check caches/declarations but no static export or browser reports. Does not prove E2E passed and never replaces the local hook. |
| `npm run check:quick` | During development check locales, architecture, ESLint, CSS, types and units. Requires dependencies. Generates Next types. Does not build or replace the full gate. |
| `npm run check:quality` | ESLint, Prettier, rustfmt and Clippy only, with the same zero-warning policy; excludes build, types and agent checks. |
| `npm run validate:batch [-- --status\|--cancel]` | Run `check:all` once for the complete staged change set and write a batch receipt for the final tree. Unstage, then commit cohesive subsets; intermediate commits reuse the receipt and the final commit receives `Local-Validation`. Requires a clean working tree/index with every intended change staged. `--status` compares the working tree with the receipt; `--cancel` discards it. Writes only the ignored local receipt; never commits, stages or stashes. |
| `node scripts/check-all.mjs [--quality-only \| --ci]` | Runner behind the aggregate commands. Runs selected checks sequentially and rejects errors/warning diagnostics, including exit-zero warnings. Default includes critical E2E/export even if `CI=true`; only explicit `--ci` omits E2E, while `--quality-only` selects four quality checks. Requires npm and the selected tools; writes their generated artifacts/caches. |
| `npm run check:agents` | Run agent-resource, skill, ADR and Mantine validators including skill regression tests. Requires npm dependencies. |
| `npm run check:agent-resources` | Check local Markdown links/anchors and rule/skill/state/product indexes. |
| `npm run check:skills` | Check skill names, YAML metadata and resource structure with installed dependencies. |
| `npm run test:skills` | Run offline Node tests for skill metadata, routes, optional capabilities and negative fixtures. Requires installed dependencies. |
| `npm run check:skills:context` | Report entry point word and character counts without loading the reference catalogs. Read-only with installed dependencies. |
| `npm run check:skills:coverage` | Check skill responsibilities, recovery, acceptance and routing coverage. Read-only with installed dependencies. |
| `npm run check:skills:consistency` | Compare documented commands, module selection and known stale guidance to the checkout. Read-only with installed dependencies. |
| `npm run check:skills:references` | Check local links and Markdown reachability from each definition. Read-only with installed dependencies. |
| `npm run check:adrs` | Check ADR fields, relationships and index consistency. |
| `npm run check:mantine-references` | Verify stored Mantine reference hashes, source relationships and catalogs; read-only and offline. |
| `npm run check:commands` | Compare this inventory with npm scripts and documented aliases; read-only. |
| `npm run check:i18n` | Check registered views, journeys and generated indexes. Compare supported locale namespaces, message keys, nonempty strings and interpolation variables; requires the installed TypeScript API. |
| `npm run check:architecture` | Inspect static-export configuration and application import boundaries with the installed TypeScript API; no application execution/build. |
| `npm run check:tauri-config` | Check app identity, native project synchronization, icons and capability references; no SDK or build needed. |
| `npm run check:validation-policy` | Check mandatory gate steps, approved commands/lifecycles, strict lint flags and hook/CI wiring; read-only. |
| `npm run check:tracked-files` | Inspect the Git index for prohibited generated artifacts; requires Git and never modifies staging. |
| `npm run check:commit-message -- <message-file>` | Validate an existing UTF-8 message file as Conventional Commits without scope; used by `commit-msg`, not pre-commit. Read-only. |
| `npm run test:validation` | Run Node's built-in tests for validators, warning handling, hooks and receipts; requires Git/npm. Browser spacing regression tests run when Playwright Chromium is installed. Creates and removes isolated fixtures under ignored `node_modules/.cache/validation-fixtures/`; creates no commits and runs no application builds. |
| `npm run test:unit` | Run Vitest unit/component tests once using jsdom, React Testing Library and user-event; discovers `testing/*.{test,spec}.{ts,tsx}` recursively under application source roots. May write ignored dependency caches; no app build or native runtime. Included in `check:all`. |
| `npm run test:unit:watch` | Watch the same Vitest suite and rerun affected tests during development; stop with Ctrl+C. Same prerequisites and cache effects as `test:unit`. |
| `node scripts/check-project.mjs <validator>` | Shared CLI for `commands`, `i18n`, `architecture`, `tauri-config`, `validation-policy` and `tracked-files`; same prerequisites as their npm commands. |
| `npm run typecheck` | Generate Next.js declarations (`next typegen`), then run TypeScript 7 without emitting JS or reusing incremental diagnostics. Writes `.next/types/` and `next-env.d.ts`. No prior build required. |
| `npm run lint:css` | Run Stylelint and the Norian token, module and breakpoint checks on application CSS. Read-only. |
| `npm run catalog` | Starter only. Start local Norian Storybook on loopback, preferring port 6006 and retrying occupied ports. |
| `npm run catalog:build` | Starter only. Build the isolated visual reference into ignored .ui-audit/catalog. Requires installed dev dependencies. |
| `npm run design:score` | Pass -- FILE.json to score an evidence-backed design review. Without input prints the submission shape. Exits nonzero for invalid input, declared blockers or usability, accessibility or responsive ratings below 3/5. Other verdicts are advisory. |
| `npm run ui:compare` | Pass -- BASELINE CURRENT audit directories to compare matched PNGs in Chromium. Reports changed pixels and missing states. Append `--pair es-CO:B es:home` to match one language and state from each audit by theme and viewport. Includes unchanged pairs, full-page dimensions and total pixels. Read-only. Differences exit 1, including unmatched states. |
| `npm run lint` | Run ESLint; fail on warnings. |
| `npm run lint:fix` | Apply available ESLint fixes; modifies files. |
| `npm run format:check` | Check Prettier formatting. |
| `npm run format` | Apply Prettier formatting; modifies files. |
| `npm run lint:rust` | Run locked Clippy on all crate targets with warnings denied; requires native dependencies. |
| `npm run format:rust:check` | Check Rust formatting; requires rustfmt. |
| `npm run format:rust` | Apply rustfmt; modifies Rust files. |

## Template updates

See [template updates](../docs/template-updates.md) for ownership, release and
conflict procedures.

| Command | Purpose / requirements |
| --- | --- |
| `npm run template:sync -- --from <tag> [--to <tag-or-full-commit>] [--apply]` | Preview or apply from a clean Git checkout. Use --template URL or TEMPLATE_REPO_URL, --list, --no-fetch for local tags, --state FILE or --set-baseline TAG for initial adoption. Applying trusted releases requires npm, Rust for native products and Chromium for existing E2E suites. |
| `npm run template:plan` | Inspect a release without modifying the product. Review the inferred profile and local ignore changes. Accepts --json, --only, --exclude and --signed (tags only). |
| `npm run template:diff` | Show the candidate patch and review decisions. |
| `npm run template:apply` | Rebuild a trusted plan with --to and --plan-id, install, verify and stage it. Full commit targets require the plan ID. |
| `npm run template:status` | Show pins, dirty status, candidate, retained choices, unresolved conflicts and staged paths eligible or ineligible for --adapt. |
| `npm run template:history` | Show tracked update reports. |
| `npm run template:continue` | Revalidate the isolated candidate. Use --accept-reviewed after staging manual decisions there. Repeat --adapt PATH for each additional reviewed product file. |
| `npm run template:abort` | Discard the pending candidate and its resolutions. |
| `npm run template:rollback` | Verify and stage the inverse of the latest committed update if its files are unchanged. |
| `npm run template:adopt` | Use --to TAG to verify and record an initial known baseline without applying changes. |
| `npm run check:unused` | Starter only. Report unused code and dependencies. Review optional integrations before deleting anything. |
| `npm run agent:context` | Use -- --task TEXT for local skill suggestions, product facts, acceptance evidence and checks. Reads configuration only. |
| `npm run agent:eval` | Starter only. Local routing smoke tests. --live runs billed read-only Codex evaluations with project excerpts and writes metrics under .ui-audit. Select --case ID. |
| `npm run agent:verify` | Pass -- --task TEXT to run recommended checks in order. Review manual acceptance separately. |
| `npm run catalog:mcp` | Starter only. Serve the catalog with opt-in MCP at /mcp on the printed loopback URL, preferring port 6006. |
| `npm run test:visual` | Starter only. Compare Chromium references by OS, scheme and viewport. Pass -- --update-snapshots only for intentional reviewed changes. |
| `npm run test:api` | Starter only. Exercise an HTTP repository against local MSW fixtures with no remote API. |
| `npm run test:coverage` | Starter only. Report unit coverage under .ui-audit and require 100% statements, branches, functions and lines for application sources. |
| `npm run test:device` | Starter only. Use -- ios [UDID] for an installed simulator launch and English Home OCR check, -- mobile [DEVICE] for Maestro navigation in English or -- desktop BINARY with tauri-driver on Linux/Windows. |
| `npm run test:performance` | Starter only. Budget initial gzip JavaScript and median navigation to first visible heading across five fresh Chromium contexts per route. |
| `npm run template:doctor` | Read-only risk summary of template changes. Accepts plan selectors including --to and --no-fetch. Dirty, pending or review-required plans exit nonzero. |
| `npm run template:imports` | Preview a public import migration with -- --file PATH. --write only changes an owned pending candidate. Review and stage separately. |
| `npm run template:pack` | Starter only. Package a private, versioned standalone updater under .ui-audit/cli without publishing. |
| `npm run test:starter` | From the starter, test release version selection and generate Clean and Example fixtures under ignored src-tauri/target, install dependencies and run both gates. Requires Git, Rust and Chromium for the separate Clean UI audit. Test feature generation, identity, all build entry points from the web profile, packed references, example removal and a customized profile upgrade using temporary Git histories. Test the historical migration using local tags when available (set TEMPLATE_TEST_REPO to a local clone). Keeps the Clean browser audit under .ui-audit/clean and removes fixtures after testing. |
| `node starter/publish-wiki.mjs <directory>` | Starter only. With Node and an existing output directory, render both tour guides into Home.md and Espanol.md. Overwrites those two files locally. The publication workflow supplies the wiki checkout and handles Git. |
| `npm run project:inventory` | Starter only. Validate the source inventory on disk. Append `-- --index` to also compare it with the Git index. After reviewing and staging the release files, use `-- --write` to replace starter/distribution.json from the index. Requires Git and Node. Never scans untracked files. |
| `npm run test:template` | Run offline Node regressions for manifest validation, tag and full commit selection, scoped patch application, local-path preservation and conflict recovery. Creates and removes fixtures under ignored `node_modules/.cache/template-sync-fixtures/`; no network or application build. Included in `check:all`. |

## Browser E2E

The template contains no E2E tests. Run browser test commands after adding product specs under `testing/e2e/`. Chromium remains available for independent UI audits.

| Command | Purpose / requirements |
| --- | --- |
| `npm run test:e2e:install` | Download Playwright Chromium, Firefox and WebKit to the user cache. On Linux append `-- --with-deps` to install OS libraries (requires system permissions). |
| `npm run test:e2e` | Run the active critical per-view journeys across Chromium, Firefox and WebKit against a fresh Firebase-disabled static export on a free E2E port (prefer `E2E_PORT` or 4183, then retry busy ports). Requires installed browsers/free port; writes `.next/`, `out/`, `test-results/` and `playwright-report/`. Full matrix is explicit/manual, not the local default. |
| `npm run test:e2e:critical` | Run the same active journeys with Chromium and one worker; included in local `check:all` and hooks when product specs exist. Builds fresh static output with Firebase disabled, serves a free E2E port (prefer `E2E_PORT` or 4183, then retry busy ports) and writes Playwright reports/traces. Requires installed Chromium (`npx playwright install chromium`) and a free port; no automatic browser download or native packaging. |
| `npm run test:e2e:report` | Serve the latest local HTML report; requires a previous E2E run and opens a browser. Stop with Ctrl+C. |
| `npm run ui:audit` | For a trusted static prototype use `npm run ui:audit -- --prototype DIR --out EMPTY_DIR` with installed Chromium. DIR must be a child of .ui-audit. Capture index.html?variant=A/B/C in both themes, reject inline styles and index captures without an app build or language override. For the app, audit all locale folders by default or select `-- --languages es,en`. Build a fresh Firebase-disabled static export (unless `-- --no-build`), serve it on a free ephemeral port, and run axe WCAG/best-practice checks, horizontal-overflow checks, console/page-error checks and full-page screenshots across the registered views in config/views.json (including the optional example states) at 320/390/768/1280/1440px in light and dark themes. Writes ignored `.ui-audit/report.{json,md}` and `screenshots/`; accept `-- --out <dir>` to select an empty custom directory. Requires Playwright Chromium; reports spacing at rest and on sampled hover and keyboard focus. Exits nonzero on spacing blockers, serious/critical violations, overflow, console errors or missing captures. Not part of `check:all`. |
| `npm run score:design-review -- <cases.json> <submissions.json> [--json]` | Score review-calibration submissions against the benchmark cases: per-case/total recall, precision, severity accuracy, false positives, false blockers and incomplete findings; manual design cases are listed for rubric scoring. Read-only; accepts JSON and prints Markdown (or JSON with `--json`). See the `design-ui-ux` calibration reference. |

## Firebase

Firebase commands acquire the pinned CLI on first use through npm exec. See [Firebase state](state/firebase.md). Java 21+ is required for database/Storage emulators.

| Command | Purpose / requirements |
| --- | --- |
| `npm run firebase:emulators` | Start localhost Auth, Firestore, Storage and RTDB emulators for `demo-template`; downloads binaries on first use and writes ignored logs/cache. Stop with Ctrl+C. |
| `npm run test:firebase:rules` | Start demo emulators, run `node --test firebase/testing/rules.test.mjs`, then stop them. Requires Java, free ports and initial downloads; real client authorization tests, separate from the offline unit gate. |
| `npm run firebase:deploy:rules -- --project <project-id>` | Deploy Firestore rules/indexes, Storage and RTDB rules to an explicit cloud project. Requires CLI login, enabled services and permission; replaces remote rules/index configuration, never automatic. |
| `npm exec --yes --package=firebase-tools@15.37.0 -- firebase login` | Authenticate the on-demand CLI using a browser; stores local CLI credentials for cloud operations. |
| `npm exec --yes --package=firebase-tools@15.37.0 -- firebase deploy --project <project-id> --only firestore:rules,firestore:indexes,storage` | Deploy only Firestore/Storage config when RTDB is absent; requires authenticated cloud permissions and replaces selected remote configuration. |

## Native development and initialization

All runner-based native commands load `.env.local` (process env wins).
See [native state](state/native.md) for signing and host prerequisites.

| Command | Purpose / requirements |
| --- | --- |
| `npm run native -- <action> [target] [args]` | `list` lists targets; `doctor <target>` checks basic prerequisites without installation; `build <target> [--release]` packages with target SDKs and writes frontend/native artifacts; `dev <desktop\|android\|ios>` starts development. Release connects host signing env. |
| `node scripts/native.mjs <action> [target] [args]` | Runner behind `native` and native aliases; same side effects and requirements. |
| `npm run native:identity -- --name "My App" --identifier com.company.myapp [--write]` | Preview native identity synchronization; `--write` edits config/app.json and Tauri/Android/Apple files and moves MainActivity. No SDK required. |
| `node scripts/native-identity.mjs --name "My App" --identifier com.company.myapp [--write]` | Direct identity CLI; same effects as the npm command. |
| `npm run test:notifications` | Test the worker and registration wiring offline with Node. With notifications installed this also checks sender policy and `test:unit` covers the client. |
| `npm --prefix push-server ci --ignore-scripts` | Install locked Firebase Admin dependencies separately for the optional sender. Requires npm. Replaces push-server/node_modules. |
| `npm --prefix push-server start` | Run the optional sender with Firebase Admin credentials, Firestore and allowed origins. Registers devices and delivers authenticated test messages. |
| `npm --prefix push-server test` | Exercise sender policy and provider payloads offline with Node. No credentials or external writes. |
| `npm run test:native` | Offline Node tests for host/signing/architecture plans and identity synchronization; no native builds. |

Native development starts the frontend automatically. SDKs and Rust targets must
be installed on the host. Mobile projects are included; init is for deliberate
regeneration and may rewrite native projects or install host dependencies.

| Command | Purpose / requirements |
| --- | --- |
| `npm run tauri -- <args>` | Invoke the installed Tauri CLI; side effects depend on the subcommand. |
| `npm run desktop:dev` | Start the desktop app with development tooling; requires the host's Tauri prerequisites. |
| `npm run android:dev` | Run Android development; requires Java, SDK/NDK and a device/emulator. |
| `npm run ios:dev` | Run iOS development; requires macOS/Xcode and a simulator or provisioned device. |
| `npm run android:init` | Generate/regenerate the Android native project. |
| `npm run ios:init` | Generate/regenerate the Apple native project; requires macOS. |

## Native testing builds

Commands below default to debug mode; append `-- --release` for release packaging.
They build the static frontend before packaging.
They write native build artifacts. Desktop packaging requires the matching OS;
Android requires its SDK/NDK/Java; iOS requires macOS/Xcode. See the
[native state](state/native.md) for targets and output paths.

| Command | Purpose / requirements |
| --- | --- |
| `npm run desktop:build` | Build debug packages for the current desktop host. |
| `npm run build:macos` | Build host-architecture `.app`/`.dmg` with ad-hoc signing. |
| `npm run build:macos:universal` | Build universal `.app`/`.dmg`; requires both Apple desktop Rust targets. |
| `npm run build:windows` | Build unsigned debug NSIS `.exe` and MSI packages. |
| `npm run build:linux` | Build unsigned debug DEB, RPM and AppImage packages. |
| `npm run android:build` | Build development-signed debug APKs. |
| `npm run build:android:debug` | Equivalent to `android:build`. |
| `npm run build:android:apk` | Equivalent to `android:build`; debug APKs by default, signed release APKs with `-- --release`. |
| `npm run ios:build` | Build debug iOS packages with the debugging export method; requires development signing for devices. |
| `npm run build:ios:simulator` | Build unsigned Apple Silicon simulator archive. |
| `npm run build:ios:simulator:intel` | Build unsigned Intel simulator archive. |
| `npm run build:ios:device` | Alias of `ios:build`. Build ARM64 device package using development signing and debugging export. |
