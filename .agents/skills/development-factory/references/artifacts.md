# Artifact Contracts and Handoffs

Read when writing a plan, candidate, review or decision. Copy only the needed template
into the run artifact directory, replace every example value with actual evidence and
submit its absolute path to the helper. Templates are shapes, never pre-existing proof.
Keep logs/screenshots out of the source tree. JSON validation checks structure/identity;
the coordinator and reviewers must evaluate the substance and real tool output.

## Plan

Use [spec.json](../templates/spec.json) with the [specification procedure](specification.md).
The helper enforces the complete version-1 schema described in
[specification](specification.md#handoff-quality), including evidence paths, criterion
coverage, dependency cycles, publication configuration and unknown-field rejection.
Model IDs must match actual child sessions including variant; reviewers use `opencode-go`.
For a non-runtime task, set `runtime: false` and use
`structuralPlan: {reason, command, args}` instead of `testPlan: {command, args}`.

`plan` records `specHash` and a versioned copy. `status` owns the current `id`, `round`,
`specHash`, worktree and model identities. Do not invent hashes or mutate `state.json`.
Here, candidate fields refer to the candidate report (`status.candidate.report`);
`status.candidate.mergeHeads` additionally records the actual pending Git merge parents.
For changed requirements, `invalidate` an active candidate first, then submit a new plan
in building status. Old captures remain historical evidence but cannot satisfy a new
round or spec hash; capture fresh evidence for the active identity.
Changing the spec hash or selected context content in building status archives existing
capture progress and clears its slots. Replanning identical spec and context hashes
preserves those slots. Each plan retains an immutable context manifest with selected
file hashes: before preparation the evidence must match the recorded baseline; afterward
it is read from the assigned worktree, regardless of the invoking linked checkout.

Use `context <id>` for a read-only recovery packet with original input, saved identities,
artifact pointers and context drift. It does not expand capture logs or contact remotes.
Missing legacy manifests are explicitly unavailable; never treat current file bytes as
proof of a past read. Drift is reported for coordinator reconciliation, not automatically
resolved or a new approval. For deliberate context changes, invalidate a frozen candidate
first and replan in building status, retaining the historical manifests and checks.

## Candidate

Use [candidate.json](../templates/candidate.json). Read the staged tree with `git write-tree`
and HEAD with `git rev-parse HEAD` inside the assigned worktree after staging intended work.
Record the actual builder model and session for this round. The same builder session may
continue across repair rounds within the run. Include exactly one entry per spec task.
Runtime evidence is `{taskId, red: {captureId, reason: "behavior", assertion},
green: {captureId}, verificationCaptureId}`. All three IDs must refer to helper captures for the same planned
command, run, round, spec hash, worktree and task. RED must precede GREEN, exit nonzero
without a signal/tool error, contain an assertion-failure diagnostic and include the
quoted `assertion`. GREEN must exit zero without a signal/tool error. Reviewers still
judge whether this is a meaningful missing-behavior test.
Diagnostic matching strips ANSI terminal controls without modifying retained output or
its hashes. Quote an exact visible substring from the captured diagnostic, not a
reconstructed source expression whose line wrapping differs from the output.
Preserve historical RED/GREEN; after all task changes and staging, run the identical
command in task phase `check`.
The required `verificationCaptureId` must reference that successful, signal/error-free
check, started strictly after GREEN completed, with both snapshots matching the final
candidate tree and HEAD. Historical GREEN alone cannot verify the final candidate.

For an explicit `runtime: false` task, replace red/green with:

```json
{
  "taskId": "T-DOC",
  "nonRuntimeReason": "Only explanatory Markdown changes; no executable behavior.",
  "structuralCaptureId": "<task check capture ID>",
  "structuralCheck": "<exact quote from captured stdout>"
}
```

Structural checks also require both snapshots to match the final candidate tree/HEAD.
Stage the complete candidate before capturing any final task checks.

The helper refuses unstaged/untracked content and assume-unchanged/skip-worktree index
flags, which can hide working-file changes. It captures pending `MERGE_HEAD` values and
invalidates their change during review; include these frozen parent SHAs in review packets.
Ignored build/check caches are permitted,
but must not substitute unreviewed source or stale application output for the candidate.
Task `paths` are declared scope, not an enforced filesystem allowlist. Reviewers must
compare the complete candidate diff with that scope. The candidate also owns its
`package.json`, gate scripts, hooks and engine code: pinning `npm run check:all` does
not make their implementation immutable. Reject undeclared scope changes or weakened
checks; inspect tooling changes explicitly before trusting their successful output.

### Executed captures

`capture <id> <task-id|gate> <red|green|check|post-push> -- <executable> <args...>`
spawns an argument array without a shell in the assigned worktree, stripping `GIT_*`
environment variables. All other parent environment values are inherited, including
credentials when present. Full stdout/stderr is retained in private run artifacts;
use trusted planned commands, avoid printing secrets, and provide a suitably scoped
environment before launching the helper. It is not a sandbox: the command retains
ordinary process access. Warning detection recognizes documented text patterns, not
every possible diagnostic format; reviewers must also inspect the captured output.
Task commands must exactly match their plan. Runtime phases are RED, GREEN, then final
`check`; non-runtime tasks use `check`. While building, RED can retry until GREEN
starts; GREEN and check can retry without changing rounds. Every attempt is immutable,
and progress points to the newest attempt even if it fails. Repeating GREEN clears
the previous final check. Task captures are rejected once the candidate is frozen.
Task `check` and gate captures reject unstaged/untracked
content before and after execution.
Gate phases are `check` and `post-push` and execute only `npm run check:all`.
Post-push requires publication stage `pushed` and that SHA at HEAD.

[capture.json](../templates/capture.json) illustrates generated output, not an input
report to fabricate. Records contain `id`, `runId`, `round`, `specHash`, `target`,
`phase`, `command`, `args`, `cwd`, `startedAt`, `completedAt`, `exitCode`, `signal`,
`error`, `before`, `after`, `stdoutPath`, `stderrPath`, `stdoutSha256`, `stderrSha256`,
`warningCount`, `recordPath`, `sha256`. Actual snapshots contain `tree`, `head`,
`branch`, `mergeHeads`; they describe the index/HEAD, not every unstaged task edit.
Output paths are relative to the run directory under `artifacts/captures/`.
The helper creates records exclusively, checks canonical record/output hashes on load,
and derives warnings from captured output. These hashes detect inconsistency, not
malicious rewriting by a user with filesystem access. A stored child failure does not
make the capture CLI exit nonzero; inspect the record before proceeding.

## Four reviews

Use [review.json](../templates/review.json) separately for security, UX, UI and consistency.
Copy run/round/spec/tree/head and `builderSessionId` from the candidate; supply actual distinct session IDs (one per role; a role may continue across rounds)
and the role's configured model. `pass` requires empty findings. `revise`/`blocked` require
at least one concrete finding. Positives and proof are retained in every report.
The numeric `round: 1` in templates is an example: always use the current status round.

For a UI-relevant pass include a proof item shaped as:

```json
{
  "kind": "computer-use",
  "description": "Actual route/state observations and outcomes.",
  "url": "http://127.0.0.1:4174/items",
  "viewport": "390x844",
  "actions": ["Actual action and observed result"],
  "transport": "coordinator-relay",
  "operatorSessionId": "<actual browser operator session ID>",
  "screenshot": "artifacts/ui/settings-dark.png",
  "screenshotSha256": "<SHA-256 of retained PNG bytes>"
}
```

Use the actual run URL/viewport. Browser files may reside on a separate tool server;
transfer bytes into the run artifacts before submitting, never pretend a server-local
path is a local file. The helper checks containment (including symlinks), PNG/JPEG
signature, size up to 20 MiB and SHA-256. It rechecks retained bytes at approval.
These checks do not authenticate pixels or replace image inspection. Use
[browser transport](browser-review.md) for direct or reviewer-directed relay.
A native-only surface needs native evidence.
Older UI reports without retained image/hash/transport/operator fields cannot establish
a new approval under this contract. Preserve them as historical evidence; invalidate
the candidate and obtain current reviews instead of editing an already recorded report.

A passing consistency review additionally includes:

```json
{
  "kind": "check:all",
  "command": "npm run check:all",
  "exitCode": 0,
  "warnings": 0,
  "captureId": "<verifier gate check capture ID>",
  "output": "artifacts/captures/<capture-id>.stdout",
  "description": "Actual run workdir, start/end time and result."
}
```

The verifier executes this gate; consistency reads the newest gate check attempt;
a later failure supersedes an earlier pass. `output`, exit code and warnings
must equal the capture, and both snapshots must match the frozen tree and HEAD.

Failed gates/unavailable computer tools produce negative reports with actual diagnostics,
not fictitious success-shaped proof. Coordinator submits completed parallel reports one
at a time because per-run state commands intentionally serialize writes.

## Decision and recovery

Use [decision.json](../templates/decision.json). The approver receives all four complete
reports and maps them to criteria. Record its actual model/session, proof and any repair
list, and `reason` for a blocked decision. `approve` requires all four current passes; `revise` archives the round and returns
to building; `blocked` preserves the pause until explicit `resume <id> <reason>`.
A review's `blocked` verdict is evidence, not a run-state transition by itself; the
approver's decision or coordinator's `block` command records the operational pause.

If a candidate changes mid-review or a later gate/main refresh invalidates approval,
use `invalidate <id> <reason>` and start four current reviews of a new candidate; role
sessions may continue within the run. Use
`block` for a missing capability/decision/budget before a complete review set is available.
Neither command overwrites Git content. Active capture/publication intents block normal
state transitions until reconciled. The integration lock is a coordinator lease whose
long-lived owner PID is supplied explicitly to `lock`; `commandPid` separately records
the short-lived CLI. Do not substitute a temporary invocation shell for the coordinator.

### Interrupted lock recovery

Owners are JSON files at `<git-common-dir>/factory/global-lock` and
`runs/<id>/command-lock`, published atomically with complete owner content. Inspect
run ID, nonce, host, PID, operation and actual Git/process effects. `status` reads the
last atomic state snapshot without acquiring the command lock; active operations may
not yet have recorded their final result.
Use `recover-lock <id> <nonce> <reason>` for proven abandoned run-command locks. The
nonce token is validated before any recovery path is built. Recovery requires the
matching same-host owner with the exact run ID and nonce, a nonempty string host and
operation, a positive safe-integer PID and, when present, a positive safe-integer
`commandPid`, all with a dead PID (and dead `commandPid`). It journals recovery under
`artifacts/recovery/`, then removes the archived lock. The journal records parsed
owner/operation values, not a byte-for-byte copy of the serialized lock; keep exact bytes
for the lock/archive artifacts. A recovery guard is validated by its own contract
(`kind`, `operation` and `targetNonce`) independently of run-command-lock owners,
including its optional `commandPid` liveness. A `recovery-lock` exclusion guard
prevents concurrent run mutations; ownership/liveness is rechecked under the guard. A
matching same-host guard whose recorded PID is dead is revalidated and adopted for the
same nonce; a matching same-host dead archive is validated and consumed. Different,
malformed, live, remote-host or otherwise unverifiable guards and archives must be
preserved for the [malformed or unsafe run-command-lock procedure](#malformed-or-unsafe-run-command-lock),
never deleted by age. Active/uncertain integrated publication prevents lock recovery.
Coordinator leases are never automatically recovered, even if their PID appears dead.
Normal release is `unlock <id> <nonce> <coordinator-pid>` with the matching same-host,
still-live explicit owner after reconciliation; active integrated verification prevents
release. Unknown, remote-host or ended coordinator ownership requires manual recovery.

Coordinator owner identity must come from the host, not a session ID. On the current
macOS/OpenCode setup, locate the persistent CLI service with
`pgrep -fl 'opencode-cli serve'`, then verify the chosen PID with
`ps -p <pid> -o pid=,ppid=,lstart=,command=` and `kill -0 <pid>`; record that output.
`$$`, a command-shell PID, a helper PID and a child-session ID are not durable owners.
If no unique stable process can be verified, do not lock or publish: block and report
the blocker. The full sequence is in the
[publication procedure](publication.md#coordinator-owner-pid-on-macos).

For interrupted execution use `recover-capture <id> <capture-id> <nonce> <reason>`.
It requires a matching intent and same-host dead capture owner. The worker atomically
claims a nonce-bound launch permit before executing the command. Recovery revokes an
unclaimed permit, preventing delayed launch; a claimed permit requires a same-host dead
worker and process group. Claimed Windows launches, missing group data, legacy captures
without permits and live descendants require manual recovery. Recovery does not kill
processes. Commands that daemonize into another session escape process-group detection
and require manual inspection. Launch bookkeeping failure revokes the permit and attempts
to terminate the launched process tree rather than producing phase evidence.
A complete hash-checked record is reconciled; otherwise stdout/stderr and worker-result
files are archived as abandoned, never converted to success. Orphan copies are atomically
published and hash-verified on retry; mismatches are preserved for manual inspection.
For an interrupted publication intent, retry its exact stage/SHA
(and original integration nonce) after its same-host owner process stops; there is no
separate publication-recovery command.

### Malformed or unsafe run-command lock

This procedure is for a `runs/<id>/command-lock` or its
`command-lock.recovered-<nonce>` archive that is malformed, has unsuitable metadata
(for example an invalid PID or `commandPid`, a missing or non-string host/operation,
a mismatched run ID/nonce, or an unverifiable guard/journal), or otherwise cannot be
proven abandoned. It is distinct from the
[coordinator-lease procedure](#exceptional-dead-coordinator-lease-recovery). There is no
supported automatic path for these cases: `recover-lock` must fail before acquiring the
guard or writing/moving/deleting any journal, lock or archive, preserving the original
bytes. Never edit, delete, quarantine or overwrite such state merely because it is old,
invalid or looks inactive; no age-based recovery is supported. Do not quarantine anything
until the safety prerequisites in steps 1-4 are complete and unambiguous; step 5 is the
only supported quarantine procedure for these run-command-lock artifacts, and it requires
its own per-artifact checks. If
exclusion, ownership or liveness cannot be established explicitly, stop and escalate.

1. Establish an exclusive operator-controlled maintenance window for every session and
   process sharing the Git common directory. Prevent all new factory commands, recovery
   and publication for the affected run. Confirm no live command owner, recorded
   `commandPid`, recovery guard, capture worker/process group or publication operation
   remains; PID absence or lock age alone is insufficient. If exclusion, ownership or
   liveness is uncertain, remain blocked and preserve everything.
2. Inspect the exact `runs/<id>/command-lock`, any `command-lock.recovered-<nonce>`
   archive, the `recovery-lock` guard, the `artifacts/recovery/lock-<nonce>.json`
   journal, saved `state.json` and any active capture/publication intent. Record the
   exact bytes and a SHA-256 hash of each artifact before any change. Do not treat
   malformed content as permission to remove a foreign, live or unverifiable owner.
3. While the same exclusion remains in force, copy (never move) the exact lock/archive/
   guard/journal/state bytes and the observed process and Git evidence into that run's
   `artifacts/recovery/` under a new, independently chosen safe destination name that does
   not exist, for example `manual-evidence-<operator-token>/` containing `command-lock`,
   `command-lock.recovered-<nonce>`, `recovery-lock`, `lock-<nonce>.json` and `state.json`.
   Do not derive paths from untrusted metadata and never edit the original or the copy.
   Reconcile captures, journals and publication effects; preserve uncertain evidence
   instead of resolving it by guesswork.
4. Reread the original and verify its complete bytes/hash still match the archived copy,
   and reconfirm that no owner, `commandPid`, guard, capture worker/group or publication
   operation is live or unknown. On any mismatch or uncertainty, stop and preserve the
   state; do not quarantine anything.
5. This is the only supported quarantine procedure for these run-command-lock artifacts,
   and it applies separately to each verified blocking artifact, one move at a time. Only
   when every check is unambiguous,
   quarantine that exact verified artifact by moving (renaming) it into a separate, new
   quarantine destination under `artifacts/recovery/` that is distinct from that
   artifact's step-3 archival copy and does not exist, for example
   `manual-quarantine-<operator-token>/command-lock`. Use a separate, new, nonexistent
   destination for each move; never reuse a quarantine destination across artifacts.
   Never delete an artifact, never overwrite an existing path, and never race a
   rename-back. Leave each artifact's step-3 archival copy and unrelated artifacts
   intact. After each move, hash the quarantined file and require it to equal both the
   recorded pre-move hash and that artifact's step-3 archival copy's hash. Record
   operator, time, reason, exclusion controls, hashes, source/destination paths and the
   reconciliation result for each artifact. Never edit `state.json`, history, journals
   or approvals to bypass identity or liveness checks.
6. Recheck status and the artifact paths before ending maintenance. If any uncertainty
   remains, stop/escalate rather than declaring recovery or resuming automatic commands.

### Exceptional dead-coordinator lease recovery

Normal `lock`/`unlock` requires the original live coordinator PID. This manual procedure
is only for a confirmed dead owner, not a CLI bypass or automatic lease steal:

1. Establish an exclusive operator-controlled maintenance window for every session and
   process sharing the Git common directory. Prevent all new lock acquisition and
   publication. Stop or confirm stopped all coordinator, publisher and helper activity
   for the affected run; verify no live owner or integrated verifier remains. PID absence
   or lock age alone is insufficient. If control or liveness is uncertain, remain blocked.
2. Inspect the exact `global-lock` run ID, nonce, host, coordinator PID and helper PID,
   plus saved state and any active publication intent. Inspect actual local candidate,
   commit tree/parents and genuine receipt evidence, and read the real remote run-branch
   and target SHAs at every configured push URL. Reconcile whether integration happened.
3. Before changing anything, archive the exact owner/state bytes and observed Git,
   remote and process evidence under that run's `artifacts/recovery/`. Record operator,
   time, reason, exclusion controls and reconciliation findings, including any uncertainty.
4. While that operational exclusion remains in force, reread the lease and verify its
   complete identity/content still matches the archived owner. Reconfirm no owner or
   integrated verifier is live. Quarantine only that exact matching lease into a unique
   recovery artifact destination that does not exist. On mismatch, stop and preserve it.
   Never overwrite another lease or attempt a rename-back race.
5. Record the quarantine action and resulting state before ending maintenance or
   resuming work. Any interrupted publication intent still needs reconciliation through
   its supported transition; quarantining a lease does not clear or approve that intent.
   If the original nonce/live-owner requirements prevent progress, remain blocked for
   explicit operator repair rather than fabricating ownership or editing approval state.

### Missing worktree recovery

`status` still prints saved state with `worktreeError` when the run checkout is missing.
Pause the run using `block` and preserve its candidate/publication records. Confirm the
directory was actually deleted, rather than moved or temporarily unavailable, and inspect
the retained branch SHA against the last candidate HEAD or recorded delivery commit.
Unexpected branch history needs investigation before proceeding; never delete the branch.

For a confirmed missing directory, use `git worktree remove <recorded-worktree>` to remove
only its stale registration (if still registered), then `git worktree add <recorded-worktree>
factory/<id>` to reattach the retained branch at the same path. Do not globally prune other
runs or force-remove an existing checkout. This restores committed files only. A saved
candidate tree can restore staged content via `git restore --source <saved-tree> --staged
--worktree -- .` inside the newly recreated checkout, after confirming that is the intended
content. Deleted untracked/unstaged content may be unrecoverable and must be reported.

Run `prepare` to verify the reattachment, then `resume` into a fresh build/review round.
The builder must reconstruct missing task work and rerun checks; old approval is not
reused merely because the directory exists again. No state-file edits are needed.

Use `assert-approved` before the normal commits and `verify-commit` after them. The latter
checks the linear first-parent chain, the final delivery receipt, intermediate content
subsets and the reviewed final tree; intermediate commits do not need individual
receipts. `publication committed` requires the final exact receipt trailer. Both still
require independent inspection of genuine hook output.

[publication.json](../templates/publication.json) illustrates helper-owned
`status.publication`, not a submitted report. Sequential stages are `unpublished`,
`committed`, `pushed`, `validated`, `integrated`, with corresponding SHA/time fields,
`commits`, `hostedChecks` and intent/result `history`. Null SHAs mean unverified. Failed verification
records a failed result without advancing the stage. Current-stage same-SHA retries
reverify; earlier-stage replay is rejected after advancement. Publication waits preserve
approval; `block`/`resume` starts a fresh build round and resets publication progress.
A repair-budget pause retains the current reviews and decision; `resume` extends the
budget by one round and requires explicit user authorization.
See [publication](publication.md) for exact hosted-check report and transition inputs.
