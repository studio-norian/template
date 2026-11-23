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
| `factory-spec-writer` | DeepSeek V4.1 Flash | Evidence-based spec from current docs/source, skills and ADRs. |
| `factory-builder` | DeepSeek V4.1 Flash | Isolated worktree/branch, per-task RED/GREEN and repairs. |
| `factory-security` | DeepSeek V4.1 Flash | Independent security review in a fresh session; a different model is optional. |
| `factory-ux` | DeepSeek V4.1 Flash | Actor flow, clarity, friction and recovery. |
| `factory-ui` | DeepSeek V4.1 Flash | Browser/computer interaction and screenshots; capabilities require verification. |
| `factory-consistency` | DeepSeek V4.1 Flash | Architecture/readability/TDD and captured gate evidence review. |
| `factory-approver` | DeepSeek V4.1 Flash | All four reports; unanimous current approval or repairs. |
| `factory-verifier` | DeepSeek V4.1 Flash | Execute checks and capture exact-candidate evidence. |
| `factory-publisher` | DeepSeek V4.1 Flash | Authorized, validated Git publication transitions. |

The coordinator also defaults to DeepSeek V4.1 Flash. All agents use the `low` cost
tier and `#high` reasoning variant. Edit `.opencode/factory-models.json` to select each
agent's cost tier, catalog choices or explicit model override, then run
`node scripts/configure-factory-models.mjs --write`. See
[editable cost profiles](../skills/development-factory/references/models.md#editable-cost-profiles).
The uniform defaults are user-selected, not benchmark winners. Builder/security model
diversity is recommended, not required; shared-model planning is supported.
The coordinator checks model access and real tool availability per run.
Spec/review/approval profiles deny built-in edits and shell execution. Verification and
publication are separate executors with shell access and no direct edit permission. External MCP
tools have separate permission actions. Role instructions also prohibit mutations; these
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
A blocked or failed review is retained as negative evidence.

`invalidate` returns stale or post-publication-failed candidates to a new build round.
`block` records an operational pause; `resume` explicitly starts a new round. `plan`
can revise the spec in a build round, preserving its previous version. A changed hash
archives and clears capture progress; an identical hash preserves it. Changes require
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

On 2026-11-23, a maintenance pass over HEAD
`88e5251c854b69024dc60b0d53b9ad5577e9af5a` with the then-staged tree
`ba16deacd96e3ec2947b3d07d4b83d80af103fb9` reported a zero-warning `check:all`
pass: 16 checks, including 61 factory, 15 validation, 8 model and 7 application
tests, plus formatting, lint, types and Rust checks. That snapshot is historical:
the current foundation-repair edits changed the candidate after it was captured.
They still require a fresh complete gate and all four reviews, and no formal
factory capture IDs exist for this maintenance pass. The collector also read eight
completed review trials without retaining reasoning/native payloads. These checks
do not establish a real input-to-main pilot or successful publication.

On 2026-11-18, `check:all` passed without warnings, including factory/validator regressions,
application unit/component tests and Rust checks. The skill loaded through this OpenCode harness and named UI/UX profiles
executed. The UI child reported the configured MiniMax model and correctly inspected a
PNG. Its browser calls failed with `browser.disconnected`; no clicks or screenshots
were produced. The coordinator's browser listed tabs successfully, demonstrating that
the child's desktop connection must be checked independently. The UI role now explicitly
stops at that disconnect instead of retrying. A complete AI-driven input-to-main run and
the UI model's real browser interaction remain unverified. Browser attachment, native
runtime, model access and remote permissions are per-run prerequisites.

The helper checks supplied evidence structure and Git identity, not the truth of an
agent's claim, screenshot authenticity or actual model identity. The coordinator must
retain and inspect real tool output. E2E suites remain unconfigured. This setup preserves
[ADR-0001](../adr/0001-local-validation-receipts.md), including local receipt trust and
builds remaining outside the validation gate.
