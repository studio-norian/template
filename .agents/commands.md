# Project Commands

Complete inventory of `package.json` scripts. Run from the repository root; pass
extra arguments after `--`. `package.json` owns the executable definitions.
Maintain this inventory as required by the [core rules](rules/core.md).

## Setup and web

| Command | Purpose / requirements |
| --- | --- |
| `npm ci` | Install locked dependencies; requires Node.js/npm and replaces `node_modules/`. |
| `npm run hooks:install` | Enable versioned Git hooks for this checkout; changes local Git configuration. |
| `npm run dev` | Start Next.js development at `127.0.0.1:3000`. |
| `npm run web:dev` | Alias of `dev`, with argument forwarding. |
| `npm run build` | Compile and export the web app to `.next/` and `out/`. |
| `npm run web:build` | Alias of `build`, with argument forwarding. |
| `npm run build:web` | Equivalent to `build`; retained for build workflows. |
| `npm run web:preview` | Serve existing `out/` at `127.0.0.1:4173`; build first. Accepts `-- --port <port>`. |

## Validation and formatting

Checks do not intentionally rewrite source files. Type-checking generates Next.js
declarations; checkers may write caches. The local gate's critical E2E step also
exports the web app; CI/quality profiles do not. No check packages native apps.
Fix/format commands below modify source files.

| Command | Purpose / requirements |
| --- | --- |
| `npm run check:all` | Complete local gate: agent/project validators, validation/factory/model/template/council regressions, unit/component tests, formatting, lint, types, Rust checks and critical Chromium E2E. Requires Node/npm, Git, native toolchains, installed Chromium and a free E2E port (default 4183; set `E2E_PORT` to isolate concurrent runs). E2E builds a fresh static export and writes browser reports. Any failed check or warning blocks success; no native packaging. |
| `npm run check:ci` | Receipt-aware hosted profile: same checks as `check:all` except critical E2E. Requires Node/npm, Git and native toolchains; writes check caches/declarations but no static export or browser reports. Does not prove E2E passed and never replaces the local hook. |
| `npm run check:quality` | ESLint, Prettier, rustfmt and Clippy only, with the same zero-warning policy; excludes build, types and agent checks. |
| `npm run validate:batch [-- --status\|--cancel]` | Run `check:all` once for the complete staged change set and write a batch receipt for the final tree. Unstage, then commit cohesive subsets; intermediate commits reuse the receipt and the final commit receives `Local-Validation`. Requires a clean working tree/index with every intended change staged. `--status` compares the working tree with the receipt; `--cancel` discards it. Writes only the ignored local receipt; never commits, stages or stashes. |
| `node scripts/check-all.mjs [--quality-only \| --ci]` | Runner behind the aggregate commands. Runs selected checks sequentially and rejects errors/warning diagnostics, including exit-zero warnings. Default includes critical E2E/export even if `CI=true`; only explicit `--ci` omits E2E, while `--quality-only` selects four quality checks. Requires npm and the selected tools; writes their generated artifacts/caches. |
| `npm run check:agents` | Run agent-resource, skill, ADR and Mantine reference-integrity validators. |
| `npm run check:agent-resources` | Check local Markdown links/anchors and rule/skill/state/product indexes. |
| `npm run check:skills` | Check skill names, metadata and resource structure. |
| `npm run check:adrs` | Check ADR fields, relationships and index consistency. |
| `npm run check:mantine-references` | Verify stored Mantine reference hashes, source relationships and catalogs; read-only and offline. |
| `npm run check:commands` | Compare this inventory with npm scripts and documented aliases; read-only. |
| `npm run check:i18n` | Compare supported locale namespaces, message keys, nonempty strings and interpolation variables; requires the installed TypeScript API. |
| `npm run check:architecture` | Inspect static-export configuration and application import boundaries with the installed TypeScript API; no application execution/build. |
| `npm run check:tauri-config` | Check app identity, native project synchronization, icons and capability references; no SDK or build needed. |
| `npm run check:validation-policy` | Check mandatory gate steps, approved commands/lifecycles, strict lint flags and hook/CI wiring; read-only. |
| `npm run check:tracked-files` | Inspect the Git index for prohibited generated artifacts; requires Git and never modifies staging. |
| `npm run check:commit-message -- <message-file>` | Validate an existing UTF-8 message file as Conventional Commits without scope; used by `commit-msg`, not pre-commit. Read-only. |
| `npm run test:validation` | Run Node's built-in tests for validators, warning handling, hooks and receipts; requires Git/npm. Creates and removes isolated fixtures under ignored `node_modules/.cache/validation-fixtures/`; creates no commits and runs no application builds. |
| `npm run test:factory` | Run Node's factory lifecycle and context/recovery contract regressions in `factory.test.mjs` and `factory-context.test.mjs`; requires Node/Git. Creates and removes isolated Git repositories, synthetic commits and worktrees under ignored dependency caches; never changes project refs or publishes. Included in `check:all`. |
| `npm run test:models` | Run Node's model-evaluation metric and identity regressions; offline, no model calls or file writes. Included in `check:all`. |
| `npm run test:unit` | Run Vitest unit/component tests once using jsdom, React Testing Library and user-event; discovers `testing/*.{test,spec}.{ts,tsx}` recursively under application source roots. May write ignored dependency caches; no app build or native runtime. Included in `check:all`. |
| `npm run test:unit:watch` | Watch the same Vitest suite and rerun affected tests during development; stop with Ctrl+C. Same prerequisites and cache effects as `test:unit`. |
| `node scripts/check-project.mjs <validator>` | Shared CLI for `commands`, `i18n`, `architecture`, `tauri-config`, `validation-policy` and `tracked-files`; same prerequisites as their npm commands. |
| `npm run typecheck` | Generate Next.js declarations (`next typegen`), then run TypeScript 7 without emitting JS. Writes `.next/types/`, `next-env.d.ts` and type-check caches; no prior build required. |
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
| `npm run template:sync -- --from <tag> [--to <tag>] [--apply]` | Preview or apply only the paths in `template-sync.json` from a template tag. Fetches tags into `refs/template-sync/tags/`, uses a 3-way patch, writes/stages `.template-sync.json`, and never commits or pushes. `--apply` requires a clean worktree, Git and network/SSH access; `--list`, `--no-fetch`, `--set-baseline <tag>`, `--state <path>` and `--template <url>`/`TEMPLATE_REPO_URL` adjust the operation. |
| `npm run test:template` | Run offline Node regressions for manifest validation, tag selection, scoped patch application, local-path preservation and conflict recovery. Creates and removes fixtures under ignored `node_modules/.cache/template-sync-fixtures/`; no network or application build. Included in `check:all`. |

## Browser E2E

| Command | Purpose / requirements |
| --- | --- |
| `npm run test:e2e:install` | Download Playwright Chromium, Firefox and WebKit to the user cache. On Linux append `-- --with-deps` to install OS libraries (requires system permissions). |
| `npm run test:e2e` | Run the four critical per-view journeys across Chromium, Firefox and WebKit against a fresh Firebase-disabled static export on a free E2E port (default 4183; override with `E2E_PORT`). Requires installed browsers/free port; writes `.next/`, `out/`, `test-results/` and `playwright-report/`. Full matrix is explicit/manual, not the local default. |
| `npm run test:e2e:critical` | Run the same four journeys with Chromium and one worker; included in local `check:all` and hooks. Builds fresh static output with Firebase disabled, serves a free E2E port (default 4183; override with `E2E_PORT`) and writes Playwright reports/traces. Requires installed Chromium (`npx playwright install chromium`) and a free port; no automatic browser download or native packaging. |
| `npm run test:e2e:report` | Serve the latest local HTML report; requires a previous E2E run and opens a browser. Stop with Ctrl+C. |
| `npm run ui:audit` | Build a fresh Firebase-disabled static export (unless `-- --no-build`), serve it on a free ephemeral port, and run axe WCAG/best-practice checks, horizontal-overflow checks, console/page-error checks and full-page screenshots across Home, Items (empty/populated/create), Settings and not-found at 390/768/1280/1440px in light and dark themes. Writes ignored `.ui-audit/report.{json,md}` and `screenshots/`; accept `-- --out <dir>` to change output. Requires Playwright Chromium; exits nonzero on serious/critical violations, overflow, console errors or missing captures. Not part of `check:all`. |
| `npm run score:design-review -- <cases.json> <submissions.json> [--json]` | Score review-calibration submissions against the benchmark cases: per-case/total recall, precision, severity accuracy, false positives, false blockers and incomplete findings; manual design cases are listed for rubric scoring. Read-only; accepts JSON and prints Markdown (or JSON with `--json`). See the `design-ui-ux` calibration reference. |

## Firebase

See [Firebase state](state/firebase.md). Java 21+ is required for database/Storage emulators.

| Command | Purpose / requirements |
| --- | --- |
| `npm run firebase:emulators` | Start localhost Auth, Firestore, Storage and RTDB emulators for `demo-template`; downloads binaries on first use and writes ignored logs/cache. Stop with Ctrl+C. |
| `npm run test:firebase:rules` | Start demo emulators, run `node --test firebase/testing/rules.test.mjs`, then stop them. Requires Java, free ports and initial downloads; real client authorization tests, separate from the offline unit gate. |
| `npm run firebase:deploy:rules -- --project <project-id>` | Deploy Firestore rules/indexes, Storage and RTDB rules to an explicit cloud project. Requires CLI login, enabled services and permission; replaces remote rules/index configuration, never automatic. |
| `npx firebase login` | Authenticate the installed CLI using a browser; stores local CLI credentials for cloud operations. |
| `npx firebase deploy --project <project-id> --only firestore:rules,firestore:indexes,storage` | Deploy only Firestore/Storage config when RTDB is absent; requires authenticated cloud permissions and replaces selected remote configuration. |

## Development factory

`node scripts/configure-factory-models.mjs --write` applies the per-agent cost tiers
and explicit overrides from `.opencode/factory-models.json` to the existing OpenCode
agent models and `/factory` command model, preserving prompts/permissions and unrelated
configuration. Requires Node and installed Prettier for writing; formats and edits
`.opencode/opencode.json`, makes no API/model calls.
Use `node scripts/configure-factory-models.mjs --check` for a read-only synchronization
check. Model selection tests are included in `test:models` and the complete gate.

The helper requires Node.js and Git in an existing repository with a HEAD commit.
Run from that repository or one of its linked worktrees. Input/report file arguments
are resolved from the explicit working directory; keep generated reports in the run's
artifact directory. It strips `GIT_*` environment overrides. Publication verification
uses `git ls-remote` against every configured push URL and requires remote access;
`capture` executes the planned command, whose own side effects and prerequisites apply.
The helper itself never creates delivery commits, pushes or merges. See [factory state](state/factory.md) and
the skill's [artifact contract](skills/development-factory/references/artifacts.md).

| Command | Purpose / requirements |
| --- | --- |
| `/factory <input>` | OpenCode prompt command, not a shell command. Selects the coordinator and authorizes the scoped full pipeline including validated publication; requires Go models, subagents and browser/computer tools for UI work. |
| `node scripts/evaluate-factory-models.mjs <manifest.json> <new-output.json> <opencode-cli>` | Collect completed role-calibration sessions once through an authenticated OpenCode CLI. Manifest contains `casesPath` and `trials` with role, sessionId, exact model, caseIds, optional caseAliases, prices and independent `assessment` (see calibration protocol). Supports all factory roles; separately reports verdict accuracy, missed prerequisites, assessed concept/correction/evidence quality and unassessed cases. Validates identity/completion, retains final text/timing/tokens, and exclusively creates output. No polling/model invocation; output belongs under ignored `.factory/benchmarks/`. Omits reasoning/native payloads. Catalog estimates are not invoices; assessed scores do not replace held-out runtime trials. |
| `node .agents/skills/development-factory/scripts/factory.mjs help` | Print helper usage; read-only, no repository needed. |
| `node .agents/skills/development-factory/scripts/factory.mjs init <input-file> <slug> [max-repair-rounds]` | Copy input and allocate UUID/base HEAD/state under the Git common directory. Slug is lowercase kebab-case. Optional repair budget defaults to 2 and accepts 0-20; exhaustion pauses the run as blocked. |
| `node .agents/skills/development-factory/scripts/factory.mjs plan <id> <spec.json>` | Validate and record a versioned spec/models and immutable selected-context hash manifest in a build round. Before prepare, HEAD and selected tracked files/index must match the recorded baseline under Git checkout conversions; afterward use the assigned worktree. Manifests hash actual checkout bytes. Changed spec or context archives/resets capture slots; identical spec/context preserves them. Writes state/artifacts. |
| `node .agents/skills/development-factory/scripts/factory.mjs prepare <id>` | Create isolated branch/worktree from recorded base; requires clean baseline and ignored `.factory/`. Repeated calls verify/reuse the same prepared run. |
| `node .agents/skills/development-factory/scripts/factory.mjs status <id>` | Read the last atomically saved run state and inspect worktree identity without taking the mutation lock; remains available during command contention and recovery. |
| `node .agents/skills/development-factory/scripts/factory.mjs metrics <id>` | Read-only telemetry for the run: round/verdict/finding counts, builder/approver/reviewer session IDs, capture durations by phase, gate durations, publication stage timestamps and cleanup state. Durations are observations, not billing statements. |
| `node .agents/skills/development-factory/scripts/factory.mjs context <id>` | Read-only cold-start packet: saved run/publication/operation identities, artifact/input/spec paths, original input text up to 64 KiB, lock observations and selected-context hashes/drift. Requires local Git/files only; no remote inspection or state/index writes. Missing legacy manifests are unavailable, not reconstructed as historical proof. Checkpoints and user authority still require coordinator reconciliation. |
| `node .agents/skills/development-factory/scripts/factory.mjs capture <id> <task-id\|gate> <red\|green\|check\|post-push> -- <executable> <args...>` | Execute an exact planned argument array in the prepared worktree, without a shell. Writes durable intent, immutable stdout/stderr/hash records and task progress. Task retries require building status: RED until GREEN starts, then repeat GREEN/check without resetting the round; newest attempts supersede older ones and new GREEN clears final-check progress. Gate captures require `npm run check:all`; post-push requires recorded pushed SHA. Child failures are recorded in `exitCode`, not propagated as the helper's exit status. Not a sandbox. |
| `node .agents/skills/development-factory/scripts/factory.mjs candidate <id> <report.json>` | Freeze a staged tree with historical RED/GREEN plus required runtime `verificationCaptureId` for a passing final task check after GREEN. Runtime/structural final checks must match final tree/HEAD before and after. Rejects unstaged/untracked work; changes status to reviewing. |
| `node .agents/skills/development-factory/scripts/factory.mjs review <id> <role> <report.json>` | Record one security/ux/ui/consistency report for the current candidate. Rejects stale identity, sessions reused across roles or factory runs, and invalid evidence; the same role may continue its session across repair rounds. |
| `node .agents/skills/development-factory/scripts/factory.mjs decide <id> <approver.json>` | Consume all four current reports; approve, return to a new build round, or record blocked status. A `revise` stops at the run's repair budget and pauses as blocked, preserving the round for inspection. |
| `node .agents/skills/development-factory/scripts/factory.mjs invalidate <id> <reason>` | Archive a reviewing/approved candidate and return to a new build round after code/spec/main/check changes; never rewrites Git. |
| `node .agents/skills/development-factory/scripts/factory.mjs block <id> <reason>` | Record an operational blocker and preserve evidence; does not cancel processes or remove work. |
| `node .agents/skills/development-factory/scripts/factory.mjs resume <id> <reason>` | Explicitly resume a blocked run into a new build round, preserving history. |
| `node .agents/skills/development-factory/scripts/factory.mjs assert-approved <id>` | Verify unanimous current approval and unchanged pre-commit tree/HEAD; no publication side effects. |
| `node .agents/skills/development-factory/scripts/factory.mjs batch <id> <gate-check-capture-id>` | Verify the verifier's latest exact-tree gate check capture and write the local batch-validation receipt for the reviewed final tree. Requires approved status and no pending merge; writes only the ignored local receipt, never commits or pushes. |
| `node .agents/skills/development-factory/scripts/factory.mjs verify-commit <id> <sha>` | Verify the final post-commit HEAD/tree, linear first-parent delivery chain, final delivery receipt and intermediate content subsets, or exact already-committed candidate HEAD after re-review. Intermediate trees may contain only content that survives unchanged into the reviewed final tree. Reports the final receipt and verified chain; publisher separately verifies genuine hook origin. |
| `node .agents/skills/development-factory/scripts/factory.mjs publication <id> <committed\|pushed\|validated\|integrated> <full-sha> [lock-nonce\|hosted-checks.json]` | Record sequential verified publication stages after publisher Git writes. Requires the exact final delivery receipt, a final tree equal to the reviewed candidate, frozen remote URLs, remote SHA observations and, for validated, a post-push capture plus declared hosted evidence. Final argument is required lock nonce for integrated, optional hosted report for validated only. Writes durable intent/results; network reads occur outside the command lock. |
| `node .agents/skills/development-factory/scripts/factory.mjs cleanup <id>` | After verified integration and unlock, recheck the remote target SHA and worktree identity, then remove the clean run worktree and local run branch. Refuses dirty/mismatched worktrees and preserves run artifacts and the remote run branch; idempotent after success. Writes cleanup state. |
| `node .agents/skills/development-factory/scripts/factory.mjs lock <id> <coordinator-pid>` | Acquire the integration lease for an explicitly identified live, long-lived coordinator OS process PID; return its nonce. On macOS verify the persistent `opencode-cli serve` process with `ps -p <pid> -o pid=,ppid=,lstart=,command=` and `kill -0 <pid>` (see the [owner-PID procedure](skills/development-factory/references/publication.md#coordinator-owner-pid-on-macos)); never use a shell/helper PID or a child-session ID such as `ses_...`. If no stable process is available, do not lock or publish. Fails if held and names `<git-common-dir>/factory/global-lock`. |
| `node .agents/skills/development-factory/scripts/factory.mjs unlock <id> <nonce> <coordinator-pid>` | Release only the matching same-host lease at `<git-common-dir>/factory/global-lock` with its original still-live explicit coordinator PID. Refuses active integrated verification; ended/unknown owners require the documented exceptional manual recovery. |
| `node .agents/skills/development-factory/scripts/factory.mjs recover-lock <id> <nonce> <reason>` | Recover a matching same-host dead-owner run-command lock under a recovery exclusion guard, preserving a journal. `<nonce>` must start with a letter or digit and contain only letters, digits and hyphens; `<reason>` must be a nonempty string. Refuses coordinator leases, active integrated verification, live/uncertain owners and malformed or unsafe target/archive/guard/journal metadata; never age-based. Malformed or unsafe run-command locks have no automatic path: preserve them and follow the [manual procedure](skills/development-factory/references/artifacts.md#malformed-or-unsafe-run-command-lock). |
| `node .agents/skills/development-factory/scripts/factory.mjs recover-capture <id> <capture-id> <nonce> <reason>` | Reconcile a dead same-host capture owner: revoke an unclaimed launch permit, or require its claimed worker/process group stopped. Reconcile completed evidence or atomically archive/hash-verify orphan output on retry. Claimed Windows/unknown process trees require manual recovery. Does not kill processes. |

## Council

`/council <input>` is an OpenCode prompt command, not a shell command. It selects the
council coordinator and authorizes read-only research, adversarial debate and a
report/plan. Five proposers submit independent proposals; Qwen is the opponent that
challenges the proposals and each candidate. The council is explicit-only; ordinary
requests do not activate it. The helper records state, serializes writers, validates local
citations and revalidates artifact hashes at finalization; it never invokes models, edits
source, commits or pushes. See [council state](state/council.md) and the
[council workflow](skills/council/references/workflow.md).

| Command | Purpose / requirements |
| --- | --- |
| `/council <input>` | OpenCode prompt command. Requires six configured subagents, the redactor, model access and an explicit council request. Produces a unanimous report and, for a plan deliverable, `.council/<id>/plan.md`. |
| `node scripts/council.mjs help` | Print helper usage; read-only, no repository needed. |
| `node scripts/council.mjs init <input-file> <slug> [max-rounds]` | Copy the input, allocate a UUID and write `.council/<id>/state.json`. Slug is lowercase kebab-case; rounds default to 4 (1-10). Never invokes models. |
| `node scripts/council.mjs preflight <id>` | Validate the fixed roster, configured council agents/models, coordinator shell allowlist and session format; record config/helper hashes and cross-check available sessions against the local OpenCode database. Required before the brief. |
| `node scripts/council.mjs budget <id> <budget.json>` | Record optional `maxCostUsd`/`maxTokens` limits before voting. Budgeted runs require telemetry and fail finalization when exceeded. |
| `node scripts/council.mjs telemetry <id> <telemetry.json>` | Append one validated latency/token/cost record for a phase and actor; used for audit totals and budget enforcement. |
| `node scripts/council.mjs brief <id> <brief.json>` | Validate and record the redactor brief and its hash after preflight. Rejects blocking questions; writes artifacts under `.council/`. |
| `node scripts/council.mjs proposal <id> <member-id> <proposal.json>` | Record one independent proposal for a fixed proposer/model/session; verifies local citations and requires all five proposers before the opponent challenge. |
| `node scripts/council.mjs challenge <id> <round> <challenge.json>` | Record the opponent challenge for the five proposals (round 0) or the current candidate (later round); requires the fixed opponent, current candidate hash and evidence-backed objections. |
| `node scripts/council.mjs candidate <id> <round> <candidate.json>` | Validate and record a redacted candidate; computes the candidate hash over brief hash, answer and plan and requires an objection response for every prior challenge objection. Rounds are sequential. |
| `node scripts/council.mjs vote <id> <round> <member-id> <vote.json>` | Record one approve/revise/blocked vote for the current candidate; verifies local citations. All six votes for the same candidate hash are required; the opponent binds the challenge hash and cannot approve over an open blocking objection. |
| `node scripts/council.mjs abort <id> [reason]` | Terminal operator stop for an unfinished run; writes `no-consensus.md`, records the reason and refuses finalization as a decision. |
| `node scripts/council.mjs status <id>` | Read-only summary of identity, budget, telemetry, brief/proposals/rounds/votes/consensus and abort state. |
| `node scripts/council.mjs finalize <id> <report.md> [plan.md]` | Require consensus, preflight, unchanged helper/config hashes, five proposals, proposal/final challenges, no open blocking objection, six unique sessions, intact artifact hashes, report hash/vote metadata and a budget check; with `COUNCIL_REQUIRE_HARNESS=1`, all six sessions must match local harness metadata. Writes report/plan, `final.json` and final state atomically. Never commits or pushes. |
| `npm run test:council` | Offline Node regressions for consensus, opponent objections, revision, no-consensus, plan retention, preflight, helper/config integrity, preview generation, citations, abort, locking, tamper rejection, budget and telemetry. Included in `check:all`; no model calls. |

## Native development and initialization

All runner-based native commands load `.env.local` (process env wins).
See [native state](state/native.md) for signing and host prerequisites.

| Command | Purpose / requirements |
| --- | --- |
| `npm run native -- <action> [target] [args]` | `list` lists targets; `doctor <target>` checks basic prerequisites without installation; `build <target> [--release]` packages with target SDKs and writes frontend/native artifacts; `dev <desktop\|android\|ios>` starts development. Release connects host signing env. |
| `node scripts/native.mjs <action> [target] [args]` | Runner behind `native` and native aliases; same side effects and requirements. |
| `npm run native:identity -- --name "My App" --identifier com.company.myapp [--write]` | Preview native identity synchronization; `--write` edits Tauri/Android/Apple files and moves MainActivity. No SDK required. |
| `node scripts/native-identity.mjs --name "My App" --identifier com.company.myapp [--write]` | Direct identity CLI; same effects as the npm command. |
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
| `npm run build:ios:device` | Build ARM64 device package using development signing and debugging export. |
