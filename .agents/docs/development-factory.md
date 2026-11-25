# Development Factory: Current Setup

Read when running, resuming or maintaining the factory. The reusable procedure lives
in the [development-factory skill](../skills/development-factory/SKILL.md); this guide
describes the installed configuration and its limits.

## Invocation and roles

OpenCode V2 reads `.opencode/opencode.json`. `/factory <input>` selects the primary
`factory-coordinator` and requests the complete scoped pipeline, including validated
commits, branch push and fast-forward integration into `main`. Ordinary requests to
explain or maintain the factory do not authorize publication. Input can be a prompt,
issue, error or task; the coordinator preserves it as a run artifact before planning.

The coordinator dispatches these configured subagents:

| Profile | Default Go model | Responsibility |
| --- | --- | --- |
| `factory-spec-writer` | GPT-6 Luna | Evidence-based spec from current docs/source, skills and ADRs. |
| `factory-builder` | DeepSeek V4.1 Flash | Isolated worktree/branch, per-task RED/GREEN and repairs. |
| `factory-security` | GPT-6 Luna | Independent security review in a fresh session, using a different model from the builder. |
| `factory-ux` | DeepSeek V4.1 Flash | Actor flow, clarity, friction and recovery. |
| `factory-ui` | GPT-6 Luna | Browser/computer interaction and screenshots; capabilities require verification. |
| `factory-consistency` | DeepSeek V4.1 Flash | Architecture/readability/TDD and captured gate evidence review. |
| `factory-approver` | DeepSeek V4.1 Flash | All four reports; unanimous current approval or repairs. |
| `factory-verifier` | DeepSeek V4.1 Flash | Execute checks and capture exact-candidate evidence. |
| `factory-publisher` | DeepSeek V4.1 Flash | Authorized, validated Git publication transitions. |

The coordinator also defaults to DeepSeek V4.1 Flash. All agents use the `low` cost
tier. Coordinator, consistency and approver use Flash `#max`; builder, UX, verifier
and publisher use Flash `#high`. Specification and security use Luna `#xhigh`;
UI uses Luna `#high`. This user-selected balance is not a measured optimum.
Edit `.opencode/factory-models.json` to select each
agent's cost tier, catalog choices or explicit model override, then run
`node scripts/configure-factory-models.mjs --write`. See
[editable cost profiles](../skills/development-factory/references/models.md#editable-cost-profiles).
The low-cost defaults are not universal benchmark winners. Spec writer uses Luna
after DeepSeek repeated unsupported package-manager commands in planning calibration;
security and UI use Luna by user selection; other roles retain DeepSeek Flash. Luna's
UI image/interaction capability still requires per-run verification. Builder/security model
diversity is recommended, not required; shared-model planning is supported.
The coordinator checks model access and real tool availability per run.
Spec/review/approval profiles deny built-in edits and shell execution. Verification and
publication are separate executors with shell access and no direct edit permission. External MCP
shell/filesystem tools are explicitly denied for read-only roles and the executors;
executors use the built-in shell. Web fetch/search are allowed for research, and browser
tools are explicitly allowed for coordinator/UI/UX. Subagent nesting is denied for these
roles. Role instructions also prohibit source mutations; these
controls are not an OS sandbox and evidence still needs inspection. Role prompts load individually.

## State and isolation

The Node helper uses built-ins and Git, including network `ls-remote` reads during
publication verification. It creates UUID run IDs, branches
`factory/<id>` and ignored worktrees `.factory/worktrees/<id>` beneath the initiating
checkout. It records the starting HEAD; `prepare` requires a clean baseline and never
copies uncommitted work into the run. Commands locate run state through the Git common
directory, including when invoked from a linked worktree.

State and reports live at `<git-common-dir>/factory/runs/<id>/`, outside the staged
source tree. They include input, versioned specs, candidate/TDD reports, reviews,
decisions, immutable command captures, publication intent/results and recovery journals.
Strict version-1 specs reject unknown fields and validate criteria/task coverage,
dependencies, existing context paths and declared publication/hosted-check evidence.
Reports bind to run ID, round, spec hash, staged tree and
HEAD, with pending merge parents also frozen. Hidden-index flags are rejected. `.factory/` is excluded from Git, ESLint, Prettier, TypeScript and agent-resource
traversal so another active run does not enter the parent checkout's checks.

Per-run command locks protect atomic state updates. One common integration lock with
run ID and nonce serializes main publication within this clone. It is not a lock on
GitHub or other clones; ordinary fast-forward pushes protect against remote races.
Locks are atomically published owner JSON files, never stolen automatically. Integration
ownership requires an explicitly supplied live, long-lived coordinator PID plus separate
helper PID: `lock <id> <coordinator-pid>` and `unlock <id> <nonce> <coordinator-pid>`.
The helper verifies same-host liveness, not session identity. On macOS, locate the
persistent OpenCode CLI service with `pgrep -fl 'opencode-cli serve'` and verify the
chosen PID with `ps -p <pid> -o pid=,ppid=,lstart=,command=` and `kill -0 <pid>`; record
that output and keep the process alive through integration. Never use `$$`, a
shell/helper PID or a child-session ID (`ses_...`). If no unique stable process can be
verified, block publication. Lock errors name
`<git-common-dir>/factory/global-lock`. Coordinator leases are never automatically
recovered. See the
[owner-PID procedure](../skills/development-factory/references/publication.md#coordinator-owner-pid-on-macos)
and [exceptional manual procedure](../skills/development-factory/references/artifacts.md#exceptional-dead-coordinator-lease-recovery)
for confirmed dead owners. `recover-lock` handles same-host dead-owner run-command locks
under an exclusion guard and journals recovery. Malformed or unsafe run-command lock,
archive or guard owners have no automatic path; preserve them and follow the
[run-command-lock manual procedure](../skills/development-factory/references/artifacts.md#malformed-or-unsafe-run-command-lock).
`recover-capture` revokes unclaimed
launch permits or requires the claimed worker/process group stopped; uncertain or
claimed Windows process-tree liveness requires manual recovery. Orphan copies are
atomically published and hash-checked on retry. Interrupted publication verification is reconciled
by retrying the same stage/SHA. The CLI creates no delivery commits and never pushes,
merges, launches models or starts a daemon. Capture executes planned commands without
a shell; this is not an OS sandbox and child side effects still apply.

## Validation and publication boundary

Candidates require per-task helper-generated RED/GREEN captures for the exact executable
and argument array in the spec. Evidence stores stdout/stderr, hashes, timings, exit
status, signal/error, warning count and before/after Git snapshots. Runtime tasks also
require `verificationCaptureId`: a passing final task `check` using the same command,
started after GREEN, with both snapshots matching the final candidate tree/HEAD.
Historical RED/GREEN is retained. Structural checks also bind to that final snapshot.
Explicit non-runtime
tasks require a structural capture and output quote. Captured failures remain evidence;
the capture CLI's success alone does not mean its child check passed. Four fresh reviewer sessions
inspect the same frozen candidate; all actionable findings prevent approval. UI-relevant
passing reviews require computer-use evidence; consistency reads the verifier's exact
tree/HEAD `gate check` capture and requires a successful zero-warning complete gate.
A blocked or failed review is retained as negative evidence. Task captures can retry
within the build round: RED until GREEN starts, then GREEN/final checks; all attempts
remain immutable and the newest attempt is authoritative. Frozen task captures require
invalidation before repairs. Consistency cannot reuse an old passing gate after a later failure.
UI passes require retained PNG/JPEG bytes inside run artifacts and a matching SHA-256,
with direct/relay transport and browser operator identity. Hashes do not prove authenticity.

`invalidate` returns stale or post-publication-failed candidates to a new build round.
`context <id>` emits a read-only cold-start packet with saved state/operation identities,
original input, artifact pointers and selected context file hashes. Planning records
immutable context manifests against the recorded baseline before preparation and the
assigned worktree afterward. Drift/missing files are reported; the coordinator must
reconcile them. Hashes establish content identity, not decision comprehension or authority.
Later user constraints and pending child sessions use the coordinator-maintained
[continuity checkpoint](../skills/development-factory/references/workflow.md#durable-coordinator-handoff).

`block` records an operational pause; `resume` explicitly starts a new round. `plan`
can revise the spec in a build round, preserving its previous version. Changed spec or
context hashes archive and clear capture progress; identical hashes preserve it. Changes require
all four reviewers again. The coordinator continues repairs while progressing and respects
any invocation-specific resource limit; the helper does not silently approve or schedule retries.

After approval, the publisher uses normal hook-validated commits, checks the resulting
tree with `verify-commit`, verifies the genuine receipt, and records sequential
`publication` stages: `committed`, `pushed`, `validated`, `integrated`. The publisher
performs the Git writes; the helper observes them. It freezes remote URL configuration,
requires the exact receipt trailer and queries every configured push URL for exact SHAs.
After `pushed`, the verifier captures `gate post-push`; `validated` requires the newest
matching post-push capture by completion time to be exit-0, signal/error-free and
zero-warning, with both snapshots at the candidate tree and exact pushed SHA, plus all
spec-required hosted checks. A later failed capture supersedes an earlier pass; only a
later passing capture permits retry. Hosted JSON is validated and stored as
`reported-passed`, not independently fetched from the provider.
`not-configured` requires evidence in the spec, never an unavailable-check fallback.
Integration requires the matching lease and remote target SHA. Failed verification
retains its result without stage advancement. Helper `status` remains the build/review
status; inspect its separate `publication` object before claiming completion.

`test:factory` is part of `check:all`, and therefore the existing pre-commit/receipt-based
CI gate. It covers contracts, failure/recovery paths and concurrency in isolated Git
fixtures; it does not invoke models or publish. See [commands](commands.md#development-factory)
for helper invocations and [artifact contracts](../skills/development-factory/references/artifacts.md)
for JSON templates and handoffs.

## Verification limits

See the [reliability verification matrix](factory-verification.md) for reusable
repair, interruption, concurrency and repository-context tests and their limits.

Helper regressions exercise isolated lifecycle, recovery, evidence and publication
contracts. They do not invoke models or establish a real AI-driven input-to-main pilot.
Five disposable AI-driven pilots on 2026-11-25 completed specification, isolated TDD
or structural checks, four independent reviews, approval, hook-validated commit,
local bare-remote push, full post-push validation and fast-forward main integration.
They exercised strict input validation, a genuine failed GREEN followed by retry,
dependent tasks with combined-tree checks, an Items clear-search UI task, and a
documentation-only task. Publication used disposable local bare remotes; no pilot
feature was added to the real project. Direct child desktop attachment, hosted publication and native visual
review remain unverified. Model access, transport and remote permissions are per-run prerequisites.
See [model calibration](../skills/development-factory/references/models.md#measured-calibration)
for actual role trials and their limitations; scenario answers are not execution evidence.

On 2026-11-25, DeepSeek Flash's UI child again returned `browser.disconnected`.
The coordinator browser connected and executed light/dark Settings interactions;
the child read both real screenshots through the new reviewer-directed relay transport.
This verifies relay and image input at 655×1175, not direct child connectivity or a
complete product review. The response reversed the theme-icon descriptions, so visual
claims still need grounded inspection. See [browser transport](../skills/development-factory/references/browser-review.md).

The Items pilot subsequently exercised independent UI/UX reviewer-directed browser
plans at 655×1175, DPR 1, English and dark theme: creating temporary records,
filtering, keyboard and mouse clearing, unchanged persisted data, no-match recovery
and cleanup. Both reviewers inspected original retained screenshots; child browser
attachment was still unavailable. Pilot failures led to explicit instructions against
manufacturing RED from swallowed import/setup failures, ANSI-normalized diagnostic
matching without changing captured bytes/hashes (with a regression test), and strict
review JSON serialization guidance. After all five integrations were verified, their
disposable repositories, remotes, worktrees, captured artifacts and known screenshot
temporary files were removed as requested; test records, tabs and the dev server were
also cleaned up. The retained changes are workflow guidance and helper regression fixes.

The helper checks supplied evidence structure and Git identity, not the truth of an
agent's claim, screenshot authenticity or actual model identity. The coordinator must
retain and inspect real tool output. The factory's local `check:all` gate includes
four critical Chromium E2E journeys against a fresh static export. Receipt-aware
hosted CI uses `check:ci` without E2E; the three-browser matrix remains manual.
[ADR-0002](../adr/0002-critical-e2e-local-gate.md) preserves local receipt trust while
allowing this specific local build prerequisite. Follow the per-view E2E budget in
the verification rules; a screenshot review does not replace the E2E gate.
