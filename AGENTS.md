# Project Context
## Start Here
1. Read [.agents/rules/core.md](.agents/rules/core.md), then only matching rules and scoped AGENTS.md files. Preserve unrelated work.
2. Locate the source. Use `npm run agent:context -- --task "…"` for routing if needed. Load one matching SKILL.md with the skill tool or read it directly. Follow Responsibility and Acceptance. Load linked topics and companion skills only for affected contracts.
3. Check [commands](.agents/commands.md) and [verification](.agents/rules/verification.md) before running checks. Update affected indexes. Report verified results and gaps. Never commit or push without explicit instruction.
## Current State

- Static Next.js export with React and TypeScript. Tauri 2 embeds the same files. Keep every native target and CLI available.
- Home and Settings are the base. Items belongs to Example. Check config/capabilities.json before using optional services.
- Chromium runs locally for product E2E specs or a requested UI audit. Native packaging and signing need separate verification.
## Navigation Map
Identity, views and design live in config/. Routes live in app/, product code in features/, shared UI in components/, integrations in lib/, and extensions in providers/ and styles/. See src-tauri/ for native hosts, testing/ for shared tests, scripts/ for tooling, starter/ for generation and template-sync.json for ownership.
UI starts with design-ui-ux and how-design. Keep Mantine tokens, CSS Modules, localization and accessibility. Read matching design docs below.
## Rules Index
| Rules | Read when |
| --- | --- |
| [.agents/rules/core.md](.agents/rules/core.md) | Always: scope, commits, hooks and command inventory maintenance. |
| [.agents/rules/architecture.md](.agents/rules/architecture.md) | Changing code, dependencies or application configuration. |
| [.agents/rules/design-system.md](.agents/rules/design-system.md) | Specifying, implementing or reviewing UI/UX, copy, iconography, motion or design-system guidance. |
| [.agents/rules/documentation.md](.agents/rules/documentation.md) | Changing documentation, rules, skills, templates or indexes. |
| [.agents/rules/verification.md](.agents/rules/verification.md) | Modifying or verifying code, dependencies or application configuration. |
| [.agents/rules/adr.md](.agents/rules/adr.md) | Evaluating architectural choices or changing decision records. |
## Skills Index
For missing offline topics run `npm run --silent skill:read -- use-git/references/remotes.md` with the matching path.
| Skill | Path | Load when |
| --- | --- | --- |
| `use-api-contracts` | [.agents/skills/use-api-contracts/SKILL.md](.agents/skills/use-api-contracts/SKILL.md) | Validate remote API contracts and map transport failures |
| `use-offline-first` | [.agents/skills/use-offline-first/SKILL.md](.agents/skills/use-offline-first/SKILL.md) | Queue offline writes and reconcile conflicts after reconnect |
| `use-observability` | [.agents/skills/use-observability/SKILL.md](.agents/skills/use-observability/SKILL.md) | Instrument errors and performance with privacy controls |
| `use-native-testing` | [.agents/skills/use-native-testing/SKILL.md](.agents/skills/use-native-testing/SKILL.md) | Verify installed Tauri flows on devices and desktop WebViews |
| `use-dependency-management` | [.agents/skills/use-dependency-management/SKILL.md](.agents/skills/use-dependency-management/SKILL.md) | Evaluate upgrades and remove unused dependencies safely |
| `use-data-visualization` | [.agents/skills/use-data-visualization/SKILL.md](.agents/skills/use-data-visualization/SKILL.md) | Design accessible charts and comparable metrics |
| `use-file-management` | [.agents/skills/use-file-management/SKILL.md](.agents/skills/use-file-management/SKILL.md) | Handle imports, exports and file picker permissions |
| `use-authentication` | [.agents/skills/use-authentication/SKILL.md](.agents/skills/use-authentication/SKILL.md) | Manage login, session expiry and sign out |
| `use-semver` | [.agents/skills/use-semver/SKILL.md](.agents/skills/use-semver/SKILL.md) | Version a product separately from its template |
| `use-template` | [.agents/skills/use-template/SKILL.md](.agents/skills/use-template/SKILL.md) | Generate a product |
| `create-feature` | [.agents/skills/create-feature/SKILL.md](.agents/skills/create-feature/SKILL.md) | Build a vertical product feature spanning routes, data, UI and tests |
| `use-data-persistence` | [.agents/skills/use-data-persistence/SKILL.md](.agents/skills/use-data-persistence/SKILL.md) | Choose storage, design migrations and recover persisted state across browser and native targets |
| `use-app-security` | [.agents/skills/use-app-security/SKILL.md](.agents/skills/use-app-security/SKILL.md) | Review defensive controls for credentials |
| `use-accessibility` | [.agents/skills/use-accessibility/SKILL.md](.agents/skills/use-accessibility/SKILL.md) | Audit or fix keyboard access |
| `use-performance` | [.agents/skills/use-performance/SKILL.md](.agents/skills/use-performance/SKILL.md) | Measure startup, bundle size, rendering, memory and responsiveness in static exports or native WebViews |
| `make-skill` | [.agents/skills/make-skill/SKILL.md](.agents/skills/make-skill/SKILL.md) | Authoring, reviewing or troubleshooting skills |
| `how-design` | [.agents/skills/how-design/SKILL.md](.agents/skills/how-design/SKILL.md) | Authoritative design criteria and review guidance for UI |
| `design-direction` | [.agents/skills/design-direction/SKILL.md](.agents/skills/design-direction/SKILL.md) | Define a visual identity for a new product or a major repositioning |
| `design-proposal` | [.agents/skills/design-proposal/SKILL.md](.agents/skills/design-proposal/SKILL.md) | Compare alternative layouts before implementing a new product or major redesign |
| `design-review` | [.agents/skills/design-review/SKILL.md](.agents/skills/design-review/SKILL.md) | Critique rendered UI independently and verify fixes after implementation |
| `use-design-system` | [.agents/skills/use-design-system/SKILL.md](.agents/skills/use-design-system/SKILL.md) | Apply Norian tokens, component variants and CSS Modules across products |
| `design-ui-ux` | [.agents/skills/design-ui-ux/SKILL.md](.agents/skills/design-ui-ux/SKILL.md) | End-to-end UI/UX design |
| `use-quality-tools` | [.agents/skills/use-quality-tools/SKILL.md](.agents/skills/use-quality-tools/SKILL.md) | Lint, formatting, types, native checks or agent validators |
| `use-vitest` | [.agents/skills/use-vitest/SKILL.md](.agents/skills/use-vitest/SKILL.md) | Unit/component tests |
| `use-playwright` | [.agents/skills/use-playwright/SKILL.md](.agents/skills/use-playwright/SKILL.md) | Browser E2E/automation |
| `use-git` | [.agents/skills/use-git/SKILL.md](.agents/skills/use-git/SKILL.md) | Git operations, history, template tag verification or troubleshooting |
| `use-nextjs` | [.agents/skills/use-nextjs/SKILL.md](.agents/skills/use-nextjs/SKILL.md) | Next.js routing, rendering, configuration or debugging |
| `use-tauri2` | [.agents/skills/use-tauri2/SKILL.md](.agents/skills/use-tauri2/SKILL.md) | Native APIs, IPC, permissions, OS notifications, plugins, mobile or packaging |
| `use-mantine` | [.agents/skills/use-mantine/SKILL.md](.agents/skills/use-mantine/SKILL.md) | UI component structure/public APIs/colocated docs |
| `use-lucide-icons` | [.agents/skills/use-lucide-icons/SKILL.md](.agents/skills/use-lucide-icons/SKILL.md) | Icon selection, styling, accessibility or migration |
| `use-motion` | [.agents/skills/use-motion/SKILL.md](.agents/skills/use-motion/SKILL.md) | Animations, gestures, transitions or motion performance |
| `use-i18next` | [.agents/skills/use-i18next/SKILL.md](.agents/skills/use-i18next/SKILL.md) | Translations, language selection, localization or RTL |
| `use-react-hook-form` | [.agents/skills/use-react-hook-form/SKILL.md](.agents/skills/use-react-hook-form/SKILL.md) | Form drafts, fields, validation or submission |
| `use-zod` | [.agents/skills/use-zod/SKILL.md](.agents/skills/use-zod/SKILL.md) | Schemas, parsing, transforms or inferred types |
| `use-zustand` | [.agents/skills/use-zustand/SKILL.md](.agents/skills/use-zustand/SKILL.md) | Client stores, selectors, persistence or hydration |
| `use-tanstack-query` | [.agents/skills/use-tanstack-query/SKILL.md](.agents/skills/use-tanstack-query/SKILL.md) | Async data, caching, mutations or invalidation |
| `use-specta` | [.agents/skills/use-specta/SKILL.md](.agents/skills/use-specta/SKILL.md) | Specta types, generated contracts or bindings |
| `use-firebase` | [.agents/skills/use-firebase/SKILL.md](.agents/skills/use-firebase/SKILL.md) | Firebase services, push authentication, FCM, sender integration, rules or emulators |
## Product Docs Index
| Document | Read when |
| --- | --- |
| [Product documentation scope](docs/README.md) | Adding or locating product or domain knowledge, or deciding whether content belongs in `docs/`. |
| [Studio Norian wiki](docs/studio-norian.md) | Learning the template workflow, feature areas and product commands. |
| [Studio Norian wiki in Spanish](docs/studio-norian.es.md) | Reading or maintaining the Spanish tour instructions. |
| [Push notifications](docs/notifications.md) | Enabling device registration, permissions, delivery and the standalone sender. |
| [Template updates](docs/template-updates.md) | Releasing a template version or syncing a derived project. |
| [UI patterns](docs/ui-patterns.md) | Designing, implementing or reviewing UI/UX: tokens, shared components, states, forms, feedback, accessibility, approved deviations and verification evidence. |
| [Content and UX guide](docs/content-and-ux.md) | Designing flows, states or user-facing copy: actors, jobs, per-view state coverage, voice, message patterns and accessibility content rules. |
| [Norian design system](docs/norian-design.md) | Designing a product, selecting patterns or evaluating UI acceptance. |
| [Design style profiles](docs/design-style.md) | Choosing, switching or adding a visual style preset (default, Material-inspired, Fluent-inspired, minimal editorial) and profile-controlled theme values. |

## State Index
| System | State file | Read when |
| --- | --- | --- |
| App | [Application](.agents/state/app.md) | Changing routes, UI, client state, persistence, design guidance or library ownership. |
| Native | [Native](.agents/state/native.md) | Changing Tauri configuration, plugins, platform support, builds or signing. |
| Firebase | [Firebase](.agents/state/firebase.md) | Configuring Firebase, its client/session or authorization. |
| Quality | [Quality](.agents/state/quality.md) | Changing commands, tests, validators, CI or toolchain constraints. |
| Template | [Template](.agents/state/template.md) | Releasing the template, syncing a derived project or changing template ownership. |

## Decisions Index (ADR)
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

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
