# Commit, Publish and Integrate

Read [Git workflow](../../use-git/SKILL.md), core rules,
[ADR-0002](../../../adr/0002-critical-e2e-local-gate.md) and
[ADR-0003](../../../adr/0003-batch-local-validation.md). This procedure preserves
their receipt policy; it does not create an exception to hooks or commit authorization.
Use explicit repository directories and inspected remote URLs throughout.
The coordinator orchestrates; the publisher performs authorized Git writes and
publication transitions; the verifier executes gates. Consistency reads captured gates.

## Approved candidate to feature branch

1. Confirm this invocation requests commit, push and main integration. `/factory`
   explicitly includes them; an ordinary request to explain/design the factory does not.
2. Run `assert-approved` and inspect the actual tree/reports. Install hooks in the run
   checkout. Stage only reviewed content; do not stash or stage unrelated work. Seed the
   single validation receipt from the verifier's latest exact-tree gate check capture with
   `batch <id> <gate-capture-id>`; it writes the local batch receipt for the reviewed
   final tree. Do not rerun `check:all` per commit.
3. Create one or more normal Conventional Commits without scopes. The batch receipt
   covers the complete delivery; intermediate commits must contain only content that
   survives unchanged into the final tree and do not need separate receipts. The final
   commit must receive the exact hook-generated `Local-Validation` trailer for the
   reviewed final tree. The delivery chain must be linear from the approved candidate
   HEAD to the final commit, and the final tree must equal the reviewed candidate tree.
   Split by independently reviewable files or purposes, never by writing intermediate
   versions that the reviewers did not see. Independent deliverables that warrant separate
   runs/specs still belong in separate planned runs. Stop this checkout's dev server first and use the run's
   `E2E_PORT` (default 4183) as described in the
   [workflow](workflow.md#parallel-runs); apply the same isolation to the post-push gate.
   Repairs/main refreshes may add subsequent reviewed commits to the same run. Never use
   `commit-tree` for real factory deliverables.
   If recovery re-reviewed the exact already-committed HEAD with no staged changes,
   reuse that commit only after checking its genuine tree-bound receipt; do not create
   an artificial empty commit. Missing receipt requires a normal hook-validated commit
   path, never fabrication.
4. If the hook fails because reviewed content changed or the gate capture is invalid,
   call `invalidate <id> <reason>`, fix the cause with TDD where applicable and repeat all
   four reviews. If it fails only because the batch receipt drifted or a commit split
   contains content that does not survive into the final tree, correct the staging/split
   or reseed `batch` from the still-valid gate capture; do not change reviewed content.
   Never bypass or manufacture a receipt.
5. Use `verify-commit <id> <sha>` after the normal commits: the final tree must equal the
   reviewed tree, the first-parent chain must start at the candidate HEAD, the final
   delivery commit must have its exact hook-generated `Local-Validation` receipt,
   intermediate commits must be content subsets, and the final commit's extra parents
   must equal the frozen merge heads (or it must be the exact already-committed HEAD that
   was re-reviewed). Record
   `publication <id> committed <full-sha>`; the helper stores the verified commit chain.
   Push only the run branch normally, then record `publication <id> pushed <full-sha>`.
   The helper checks `ls-remote` at every configured push URL, not a stale tracking ref.
   For authentication/protection waits that require no content
   change, retain actual diagnostics in run artifacts and leave helper status approved;
   do not call `block`, `resume` or `invalidate` merely to wait for access.
6. Delegate `capture <id> gate post-push -- npm run check:all` to the verifier after
   recording the pushed stage, bound to that exact checkout/commit. Inspect the spec's
   required hosted checks for that SHA, recording pending,
   success or failure honestly. A failed/warning gate or failed required hosted check
   blocks main integration. If required hosted checks are pending, record publication as
   pending observations in run artifacts and continue on completion notification or an explicit
   status recheck; do not poll indefinitely. A wait/authentication retry without content
   changes keeps the reviewed content approved: use `verify-commit` when reconnecting,
   rather than `resume`, which intentionally starts a new build round.
   If this branch has no configured hosted checks, record that fact and require the complete
   local post-push gate. Remote failure returns to the builder; repairs create new
    hook-validated commits and new reviews. Never rewrite published branch history by default.
7. Record `publication <id> validated <full-sha> [hosted-checks.json]`. It requires the
   newest matching post-push gate capture by completion time, begun after `pushedAt`,
   to be exit-0, signal/error-free and zero-warning, with both snapshots matching the
   candidate tree and exactly that SHA, and the remote run branch still at that SHA. A
   later failed capture supersedes an earlier success; only a later passing capture
   permits retry. For `not-configured`, omit the report; the spec's evidence is retained.

### Required hosted-check report

For `hostedChecks.state: "required"`, the validated transition requires a JSON file
with exactly `sha`, HTTP(S) `source`, ISO `observedAt`, and `checks`. Each check has
exactly `name`, `sha`, `state: "success"`, and HTTP(S) `url`. Names must be unique,
all SHAs must match the delivery commit, and every spec-required name must occur.
All supplied checks must succeed. The helper preserves the report immutably at
`artifacts/publication/hosted-checks-<sha>-<content-hash>.json` and records `reported-passed` plus its
hash. It validates supplied evidence, not the hosting provider's API or authenticity;
the publisher must retain and inspect actual provider results. A local gate cannot
replace pending or unavailable required hosted checks.

## Serial main integration

Enter this stage only after the exact commit's post-push gate passes without warnings
and every configured required hosted check has succeeded; pending checks prevent integration.
Acquire `lock <id> <coordinator-pid>`, retaining its owner nonce. Supply an explicitly
identified long-lived, live coordinator-controlled PID, never a short-lived shell/helper;
if unavailable, do not acquire the lease. The helper verifies same-host liveness, not
which session owns the PID.

### Coordinator owner PID on macOS

`lock` records the supplied PID as `explicit-coordinator-owner`; it cannot prove that
the PID belongs to a particular agent session. Do not pass `$$`, a command-shell PID,
the helper PID, or a child-session ID such as `ses_...`; none of those is a durable OS
owner. On the current macOS/OpenCode setup, identify the persistent OpenCode CLI
service and verify the selected process before locking:

```sh
pgrep -fl 'opencode-cli serve'
ps -axo pid=,ppid=,lstart=,command= | grep -F 'opencode-cli serve'
ps -p "$OWNER_PID" -o pid=,ppid=,lstart=,command=
kill -0 "$OWNER_PID" && echo 'owner alive'
```

Choose the unique service process that belongs to this desktop/session, confirm its
start time predates the run, and keep it alive through `integrated` and `unlock`.
Record the PID, command and verification output in the run artifacts. Re-run the
`ps`/`kill -0` checks immediately before acquisition and release. If several processes
match, the harness exposes no stable coordinator process, or identity/liveness is
uncertain, do not acquire the lease: block publication and report the blocker. Never
infer ownership from a shell's parent process or steal another owner's lease.

Fetch the configured remote and inspect latest main. While holding the lock:

- Confirm the approved commit contains current remote main and has no additional
  unreviewed changes. If so, a normal push of that commit to main is fast-forward.
- If main advanced and is not an ancestor, release the integration lock and return
   to the builder using `invalidate <id> <reason>`. The publisher fetches/merges main
  into the run branch with `--no-commit --no-ff`, then hands conflict resolution and
  semantic repairs to the builder, so
  conflicts and the combined tree can be tested and reviewed before a normal commit.
  Use a compliant merge message and the complete hook; never default-merge past review.
  Keep the integration lock released during this repair/review work; reacquire it only
  after the refreshed candidate has been committed, pushed and passed post-push checks.
- After a refresh, bind a new candidate to the combined staged tree and updated spec
  context, include the captured merge-head SHAs in each review packet, run all four
  current reviews (role sessions may continue), then repeat branch publication and checks.
- Immediately before publishing main, check the expected remote main SHA again. Push
  normally, never with force/force-with-lease. A remote race or non-fast-forward rejection
  releases the lock and repeats refresh/review; it is not permission to overwrite main.
- After the publisher's normal target push, record
  `publication <id> integrated <full-sha> <lock-nonce>` while holding the lease. The
  helper requires the prior validated SHA, matching same-host lease and exact remote
  target SHA at every push URL and requires the explicit coordinator PID still live.
  Release with `unlock <id> <nonce> <coordinator-pid>` after
  reconciliation, including failure paths. An active integrated verification prevents
  unlocking until its result is reconciled.
- After `unlock`, run `cleanup <id>`. It rechecks the remote target SHA, refuses a dirty
  or mismatched worktree, removes the clean worktree and local run branch, and preserves
  run artifacts. Do not remove a worktree before verified integration or force-remove
  one outside this command.

The lock coordinates factories sharing the Git common directory; it cannot lock other
clones or GitHub writers. Normal fast-forward pushes remain the remote concurrency guard.
Coordinator leases are never automatically recovered. An unknown or dead owner requires
manual reconciliation; `recover-lock` handles run-command locks only.
The helper observes publication; it does not fetch, commit, merge or push for the
publisher, or itself prove the publisher checked target ancestry before pushing.
Transitions must advance sequentially for one SHA. Same-stage/SHA retries reverify;
replaying earlier stages after advancement is rejected. Remote URL changes require
invalidation/replanning. Interrupted intents are recovered by retrying that exact
stage/SHA after the recorded same-host process stops; see
[recovery limits](artifacts.md#interrupted-lock-recovery).

Do not switch or reset another session's main checkout. A clean, idle main checkout may
be fast-forwarded after inspecting status and confirming ownership; otherwise leave it
untouched and report local synchronization pending. Remote integration and local checkout
state are different facts. Clean up only this run's processes/tabs and, after verified
integration and unlock, its clean worktree/local run branch through `cleanup`. Preserve
artifacts for recovery; never force-remove user work.

## Receipt inspection

Read the final delivery commit in first-parent order:
`git rev-parse '<sha>^{tree}'` and `git show -s --format=%B <sha>` in the run worktree.
Its message must contain the exact line `Local-Validation: v1 <that-tree-hash>`, and
the final tree must equal the reviewed candidate tree. Intermediate commits do not need
individual receipts; verify that each intermediate tree contains only content that
survives unchanged into the final tree. Retain the actual successful pre-commit output
as evidence of its origin; a manually typed trailer is not a genuine hook receipt. This
matches the current receipt contract in `scripts/ci-validation.mjs`
(project-root-relative). Do not run that CI-only script without its GitHub output
environment or copy a marker from another commit.
