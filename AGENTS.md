# Project Context

Reusable frontend starter for web, desktop and mobile apps. Next.js exports static
files; Tauri embeds them without a backend server. No product-specific domain yet.

## Start Here

1. Read `.agents/rules/core.md`, then select rules using their **Read when** conditions.
2. Locate the task's source with the navigation map and targeted searches. If present,
   read any scoped `AGENTS.md` files applying to the files being changed.
3. Choose the skill matching the task's responsibility from its description below;
   load it with the harness skill tool, then only the references it routes to for
   this task. If no loader is available, read the indexed `SKILL.md` directly and
   resolve its links relative to that file. Add a companion skill only when its
   contract is involved. Follow the selective-loading procedure in core rules; do
   not preload `.agents/` or entire reference catalogs.
4. Consult product docs and current state only when their conditions match. Read
   `.agents/commands.md` before running project commands; select required checks
   from `.agents/rules/verification.md`. Do not preload `docs/` or `.agents/state/`.
5. Execute within the requested scope, address check failures, and report actual
   changes, results and blockers. Update affected context/indexes when facts change.

Resource validation runs through `check:agents` and the existing commit/CI gate; it
checks structure and links, not whether a model selected the right context or every
documented claim is true.

## Rules Index

| Rules | Read when |
| --- | --- |
| [.agents/rules/core.md](.agents/rules/core.md) | Always: scope, commits, hooks and command inventory maintenance. |
| [.agents/rules/architecture.md](.agents/rules/architecture.md) | Changing code, dependencies or application configuration. |
| [.agents/rules/design-system.md](.agents/rules/design-system.md) | Specifying, implementing or reviewing UI/UX, copy, iconography, motion or design-system guidance. |
| [.agents/rules/documentation.md](.agents/rules/documentation.md) | Changing documentation, rules, skills, templates or indexes. |
| [.agents/rules/verification.md](.agents/rules/verification.md) | Modifying or verifying code, dependencies or application configuration. |
| [.agents/rules/adr.md](.agents/rules/adr.md) | Evaluating architectural choices or changing decision records. |

## Stack Summary

Next.js/React/TypeScript + Tauri 2/Rust; Mantine (including notifications), Lucide,
Motion and i18next for UI; React Hook Form/Zod for forms; Zustand for client state
and TanStack Query for async data. Log and Opener are installed native plugins. SQLite and push notifications are opt-in.
Every generated project supports web, desktop, Android and iOS. Platform preferences in `config/capabilities.json` must never restrict builds or remove host files or the Tauri CLI. Items belongs to Example.

UI/UX work starts with the local `design-ui-ux` workflow, which applies
`how-design` criteria, project patterns in `docs/ui-patterns.md`, content rules
in `docs/content-and-ux.md` and style profiles in `docs/design-style.md`;
Mantine remains the implementation source of truth for tokens and components,
and no external design-system runtime or packages are used.

Read [application state](.agents/state/app.md) before changing library ownership or
provider boundaries. Manifests/lockfiles own versions; consult
[quality state](.agents/state/quality.md) for compatibility, not a duplicate table.

## Current State

- Home, Items (Example only), Settings, localization, route fallbacks and transient toast feedback
  are implemented. Example data stays local. UI/UX delivery uses the `design-ui-ux`
  workflow and `how-design` criteria; Mantine owns tokens and components.
- Optional Firebase client/session and private rules are implemented; emulator
  authorization tests pass. Optional push uses a separate sender. Cloud setup is external.
- All five Tauri platforms have build targets, native environment configuration and
  signing inputs; manual artifact CI is configured.
- Local validation and receipt-based CI (ADR-0002, ADR-0003) cover project checks
  and unit tests. The local gate also runs critical Chromium journeys for each view.
  Multi-browser runs are manual. The original template tags validated pushes to main.
- Web, macOS universal, Android and iOS simulator builds have local evidence; native
  runtime coverage, signing and delivery on physical devices remain limited.

Current state is split by system in the State Index below. Read only the system
relevant to the task.

## Navigation Map

| Path | Purpose |
| --- | --- |
| `config/` | Product identity, deployment targets, feature choices, routes, storage keys and languages. |
| `app/` | Routes, layouts, metadata, loading/error/404 boundaries and global CSS. |
| `features/` | Feature components, schemas, stores and utilities. |
| `components/` | Shared UI and navigation shell. |
| `lib/` | i18n resources, Query setup and utilities; `platform/` holds native/web adapters. |
| `providers/`, `stores/`, `styles/` | App bootstrap/providers, global preferences and Mantine theme. |
| `src-tauri/` | Rust shell, capabilities, icons and platform configuration overlays. |
| `src-tauri/gen/android/`, `src-tauri/gen/apple/` | Included native project sources; generated outputs are ignored separately. |
| `starter/` (source checkout only) | Generator, distribution inventory, scaffolds and product creation tests. |
| `scripts/`, `.githooks/` | Project tooling, template sync, web preview, local validation and commit receipts. |
| `testing/`, `vitest.config.mts` | Shared unit/component test setup and rendering helpers; tests live in source-local `testing/` directories. |
| `testing/e2e/`, `playwright.config.ts` | Critical per-view E2E against a fresh static export; Chromium in the local gate, full browser matrix manual. |
| `.github/workflows/` | Receipt-based validation and manual testing builds. |
| `.agents/rules/`, `.agents/adr/` | Scoped rules and architectural decisions. |
| `.agents/state/` | Brief current state, one Markdown file per system. |
| `.agents/commands.md` | Complete npm command inventory. |
| `docs/` | Durable product and domain knowledge in Markdown. |
| `.agents/skills/` | Reusable skills and selectively loaded references. |
| `.agents/scripts/`, `.agents/templates/` | Agent-resource validators and authoring templates. |
| `package.json`, `next.config.ts`, `tsconfig.json` | Frontend dependencies, scripts and configuration. |
| `.template/` | Compatibility requirements, local update overrides and validated update history. |
| `template-sync.json` | Template sync ownership manifest: shared, regenerated and project-local paths. |
| `README.md` | Practical human setup and usage guide. |
| `node_modules/next/dist/docs/` | Installed, version-matched Next.js documentation. |
| `.next/`, `out/`, `src-tauri/target/`, `src-tauri/gen/schemas/` | Generated artifacts; not application source. |

## Skills Index

In generated projects detailed skill references are stored offline in
`.agents/skills/references.gz`. For a linked topic absent on disk, run
`npm run --silent skill:read -- use-git/references/remotes.md` with the matching
skill and relative topic path. Keep reference indexes and skill definitions on disk.

Start with one owner from the table. Follow its Responsibility and Acceptance sections. Load a companion only when its contract changes.
Check `config/capabilities.json`, installed scripts and actual source files before following examples for optional modules.
Only checkouts with `starter/` provide product generation and release tests. Firebase client
wiring is opt-in; read its project guide before changing services or authorization.
Specta guidance does not install or configure that integration.

| Skill | Path | Load when |
| --- | --- | --- |
| `use-api-contracts` | [.agents/skills/use-api-contracts/SKILL.md](.agents/skills/use-api-contracts/SKILL.md) | Validate remote API contracts and map transport failures. |
| `use-offline-first` | [.agents/skills/use-offline-first/SKILL.md](.agents/skills/use-offline-first/SKILL.md) | Queue offline writes and reconcile conflicts after reconnect. |
| `use-observability` | [.agents/skills/use-observability/SKILL.md](.agents/skills/use-observability/SKILL.md) | Instrument errors and performance with privacy controls. |
| `use-native-testing` | [.agents/skills/use-native-testing/SKILL.md](.agents/skills/use-native-testing/SKILL.md) | Verify installed Tauri flows on devices and desktop WebViews. |
| `use-dependency-management` | [.agents/skills/use-dependency-management/SKILL.md](.agents/skills/use-dependency-management/SKILL.md) | Evaluate upgrades and remove unused dependencies safely. |
| `use-data-visualization` | [.agents/skills/use-data-visualization/SKILL.md](.agents/skills/use-data-visualization/SKILL.md) | Design accessible charts and comparable metrics. |
| `use-file-management` | [.agents/skills/use-file-management/SKILL.md](.agents/skills/use-file-management/SKILL.md) | Handle imports, exports and file picker permissions. |
| `use-authentication` | [.agents/skills/use-authentication/SKILL.md](.agents/skills/use-authentication/SKILL.md) | Manage login, session expiry and sign out. |
| `use-template` | [.agents/skills/use-template/SKILL.md](.agents/skills/use-template/SKILL.md) | Generate a product, activate optional modules, migrate a project or prepare a template release. |
| `create-feature` | [.agents/skills/create-feature/SKILL.md](.agents/skills/create-feature/SKILL.md) | Build a vertical product feature spanning routes, data, UI and tests. |
| `use-data-persistence` | [.agents/skills/use-data-persistence/SKILL.md](.agents/skills/use-data-persistence/SKILL.md) | Choose storage, design migrations and recover persisted state across browser and native targets. |
| `use-app-security` | [.agents/skills/use-app-security/SKILL.md](.agents/skills/use-app-security/SKILL.md) | Review defensive controls for credentials, permissions, data boundaries and dependencies. |
| `use-accessibility` | [.agents/skills/use-accessibility/SKILL.md](.agents/skills/use-accessibility/SKILL.md) | Audit or fix keyboard access, focus, assistive names, screen reader behavior, reflow and motion barriers. |
| `use-performance` | [.agents/skills/use-performance/SKILL.md](.agents/skills/use-performance/SKILL.md) | Measure startup, bundle size, rendering, memory and responsiveness in static exports or native WebViews. |
| `make-skill` | [.agents/skills/make-skill/SKILL.md](.agents/skills/make-skill/SKILL.md) | Authoring, reviewing or troubleshooting skills. |
| `how-design` | [.agents/skills/how-design/SKILL.md](.agents/skills/how-design/SKILL.md) | Authoritative design criteria and review guidance for UI: hierarchy, layout, type, color, depth, imagery, states and finish. |
| `design-direction` | [.agents/skills/design-direction/SKILL.md](.agents/skills/design-direction/SKILL.md) | Define a visual identity for a new product or a major repositioning. |
| `design-proposal` | [.agents/skills/design-proposal/SKILL.md](.agents/skills/design-proposal/SKILL.md) | Compare alternative layouts before implementing a new product or major redesign. |
| `design-review` | [.agents/skills/design-review/SKILL.md](.agents/skills/design-review/SKILL.md) | Critique rendered UI independently and verify fixes after implementation. |
| `use-design-system` | [.agents/skills/use-design-system/SKILL.md](.agents/skills/use-design-system/SKILL.md) | Apply Norian tokens, component variants and CSS Modules across products. |
| `design-ui-ux` | [.agents/skills/design-ui-ux/SKILL.md](.agents/skills/design-ui-ux/SKILL.md) | End-to-end UI/UX design, implementation, review and browser verification for ordinary project tasks. |
| `use-quality-tools` | [.agents/skills/use-quality-tools/SKILL.md](.agents/skills/use-quality-tools/SKILL.md) | Lint, formatting, types, native checks or agent validators. |
| `use-vitest` | [.agents/skills/use-vitest/SKILL.md](.agents/skills/use-vitest/SKILL.md) | Unit/component tests, React hooks/interactions, mocks, timers, isolation, test configuration or diagnostics. |
| `use-playwright` | [.agents/skills/use-playwright/SKILL.md](.agents/skills/use-playwright/SKILL.md) | Browser E2E/automation, fixtures, locators, authentication, network, accessibility/visual checks, traces, CI or Android WebView tests. |
| `use-git` | [.agents/skills/use-git/SKILL.md](.agents/skills/use-git/SKILL.md) | Git operations, history, template tag verification or troubleshooting. |
| `use-nextjs` | [.agents/skills/use-nextjs/SKILL.md](.agents/skills/use-nextjs/SKILL.md) | Next.js routing, rendering, configuration or debugging. |
| `use-tauri2` | [.agents/skills/use-tauri2/SKILL.md](.agents/skills/use-tauri2/SKILL.md) | Native APIs, IPC, permissions, OS notifications, plugins, mobile or packaging. |
| `use-mantine` | [.agents/skills/use-mantine/SKILL.md](.agents/skills/use-mantine/SKILL.md) | UI component structure/public APIs/colocated docs, themes, styling or Mantine UI patterns. |
| `use-lucide-icons` | [.agents/skills/use-lucide-icons/SKILL.md](.agents/skills/use-lucide-icons/SKILL.md) | Icon selection, styling, accessibility or migration. |
| `use-motion` | [.agents/skills/use-motion/SKILL.md](.agents/skills/use-motion/SKILL.md) | Animations, gestures, transitions or motion performance. |
| `use-i18next` | [.agents/skills/use-i18next/SKILL.md](.agents/skills/use-i18next/SKILL.md) | Translations, language selection, localization or RTL. |
| `use-react-hook-form` | [.agents/skills/use-react-hook-form/SKILL.md](.agents/skills/use-react-hook-form/SKILL.md) | Form drafts, fields, validation or submission. |
| `use-zod` | [.agents/skills/use-zod/SKILL.md](.agents/skills/use-zod/SKILL.md) | Schemas, parsing, transforms or inferred types. |
| `use-zustand` | [.agents/skills/use-zustand/SKILL.md](.agents/skills/use-zustand/SKILL.md) | Client stores, selectors, persistence or hydration. |
| `use-tanstack-query` | [.agents/skills/use-tanstack-query/SKILL.md](.agents/skills/use-tanstack-query/SKILL.md) | Async data, caching, mutations or invalidation. |
| `use-specta` | [.agents/skills/use-specta/SKILL.md](.agents/skills/use-specta/SKILL.md) | Specta types, generated contracts or bindings. |
| `use-firebase` | [.agents/skills/use-firebase/SKILL.md](.agents/skills/use-firebase/SKILL.md) | Firebase services, push authentication, FCM, sender integration, rules or emulators. |

## Product Docs Index

Read only the page needed for the task. Product docs explain durable product and
domain knowledge; implementation status and verification evidence stay in
`.agents/state/`.

| Document | Read when |
| --- | --- |
| [Product documentation scope](docs/README.md) | Adding or locating product or domain knowledge, or deciding whether content belongs in `docs/`. |
| [Push notifications](docs/notifications.md) | Enabling device registration, permissions, delivery and the standalone sender. |
| [Template updates](docs/template-updates.md) | Releasing a template version or syncing a derived project. |
| [UI patterns](docs/ui-patterns.md) | Designing, implementing or reviewing UI/UX: tokens, shared components, states, forms, feedback, accessibility, approved deviations and verification evidence. |
| [Content and UX guide](docs/content-and-ux.md) | Designing flows, states or user-facing copy: actors, jobs, per-view state coverage, voice, message patterns and accessibility content rules. |
| [Norian design system](docs/norian-design.md) | Designing a product, selecting patterns or evaluating UI acceptance. |
| [Design style profiles](docs/design-style.md) | Choosing, switching or adding a visual style preset (default, Material-inspired, Fluent-inspired, minimal editorial) and profile-controlled theme values. |

## State Index

Current state is split by system. Read only the file needed for the task; do not
preload the directory.

| System | State file | Read when |
| --- | --- | --- |
| App | [Application](.agents/state/app.md) | Changing routes, UI, client state, persistence, design guidance or library ownership. |
| Native | [Native](.agents/state/native.md) | Changing Tauri configuration, plugins, platform support, builds or signing. |
| Firebase | [Firebase](.agents/state/firebase.md) | Configuring Firebase, its client/session or authorization. |
| Quality | [Quality](.agents/state/quality.md) | Changing commands, tests, validators, CI or toolchain constraints. |
| Template | [Template](.agents/state/template.md) | Releasing the template, syncing a derived project or changing template ownership. |

## Decisions Index (ADR)

Consult relevant accepted decisions before changing their behavior or assumptions.

| ID | Decision / Path | Status | Read when |
| --- | --- | --- | --- |
| ADR-0001 | [Local validation and CI receipts](.agents/adr/0001-local-validation-receipts.md) | superseded | Understanding the original no-build gate and receipt rationale. |
| ADR-0002 | [Critical E2E in the local gate](.agents/adr/0002-critical-e2e-local-gate.md) | accepted | Changing E2E scope, local/CI validation, receipts or commit policy. |
| ADR-0003 | [Batch local validation](.agents/adr/0003-batch-local-validation.md) | accepted | Splitting one validated change set into multiple commits or changing batch/receipt behavior. |
| ADR-0004 | [Product boundaries](.agents/adr/0004-product-boundaries.md) | accepted | Changing module ownership, platform profiles or generation contracts. |

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
