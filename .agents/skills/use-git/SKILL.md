---
name: use-git
description: Inspect and operate Git repositories, explain Git concepts, manage staging, branches, remotes, merges, recovery, tags, submodules, and collaboration, or diagnose Git failures. Use for Git tasks and questions, not ordinary code edits that require no Git operation.
---

# Use Git

## Responsibility

Operate Git only for requested repository tasks. Ordinary edits follow the core rules.

**Acceptance.** Compare refs, status and intended paths with the starting state.

## Purpose and Scope

Execute the requested Git task with a known starting state, a deliberate operation,
and verified results. Use the Pro Git references for fundamentals, daily workflows,
advanced tools, hosting, integrations, and internals. Do not treat book examples
as permission to execute them.

## Inputs and Prerequisites

- Identify the repository, requested outcome, relevant paths/revisions, and any
  intended remote and destination branch. Discover existing values before asking.
- Check `git --version`; confirm options with `git <command> -h` or the current
  manual when version-sensitive. Names such as `main`, `origin`, and `topic` in
  examples are illustrative, not assumed project settings.
- Follow project rules, especially `.agents/rules/core.md` (project-root-relative).
  Apply its commit/push authorization requirement to indirect commit creation too:
  merge commits, rebase, cherry-pick, revert, `am`, and commit-producing plumbing.
  A request to inspect, prepare, fix files, or load this skill is not a commit or
  push instruction. A commit request does not by itself request publication.

## Reference Routing

- Start with `references/index.md` and open only the topic needed.
- For inspection: `references/basics.md` and `references/history-and-search.md`.
- For committing: `references/basics.md`; for publishing: `references/remotes.md`.
- For conflicts or recovery: `references/advanced-merging.md` or
  `references/undo-and-recovery.md`.
- For source provenance, chapter coverage, and version caveats:
  `references/sources.md`. Follow linked original sections for detailed platform
  setup or advanced operations not fully specified by a local recipe.

Reference paths are skill-relative; Git commands run in the target repository,
not this skill directory. Use `git -C <repository>` when the working directory is
uncertain. Replace example arguments with inspected values before executing.

## Workflow

### 1. Inspect without changing history

```sh
git rev-parse --show-toplevel
git status --short --branch
git diff --stat
git diff --cached --stat
git branch --show-current
```

Inspect the actual diffs relevant to the request, including pre-existing staged
changes. Use `git ls-files --others --exclude-standard` to discover untracked
files; ordinary diffs do not show their content. Read relevant untracked files.
For history, first determine whether HEAD exists with `git rev-parse --verify HEAD`.
Failure is normal in a newly initialized repository. An empty current branch
name can indicate detached HEAD, not an error to repair automatically.

For remote work, inspect configured URLs and tracking with `git remote -v` and
`git branch -vv`. URLs may contain credentials; do not reproduce those secrets.
Do not assume `.git` is a directory: worktrees and submodules can use a gitfile.

### 2. Select the operation

Distinguish inspection from working-tree/index changes, local ref/history changes,
and remote publication. Choose the smallest operation that achieves the request.
Resolve unclear destination, scope, or destructive intent before changing data.
Preserve unrelated staged and unstaged changes; do not automatically stash, reset,
clean, or switch branches to make an inconvenient state disappear.

If an operation is already in progress, inspect `git status` and the conflict list.
Do not begin another merge/rebase or remove lock files without diagnosing ownership.

### 3. Execute the authorized workflow

- Follow the relevant reference and existing repository conventions.
- Use explicit paths and refs; separate paths with `--` where supported. Avoid
  blanket staging when only part of the working tree belongs to the task.
- For an authorized commit, inspect the entire staged patch and run applicable
  project checks. For a change set split into multiple cohesive commits, use the
  repository's `validate:batch` once for the complete staged tree, then commit the
  subsets without rerunning the full gate per commit. Include only intended changes;
  preserve existing authorship and identity rather than inventing user configuration.
- For an authorized push, verify the destination URL, branch, intended commit
  range, and server result. Non-fast-forward rejection is a reason to inspect
  divergence, not an instruction to force-push.
- For history replacement or deletion, verify affected refs and recovery options;
  do not escalate to force, hard reset, or deletion unless that effect is requested.
- Do not disable hooks or signing merely to bypass a failure. Diagnose the reported
  check, permissions, credentials, or environment instead.

For the original template, review the [version policy](../../../docs/template-updates.md#release-a-template-version) before publishing to main. One push produces one tag after validation. Check all unreleased commit messages for the highest impact, including breaking trailers. Keep the product version independent.

### 4. Verify

- Re-read status and the relevant staged/unstaged diff; compare with the baseline.
- After a commit, inspect `git show --stat --oneline HEAD` and the committed paths.
- After integration, inspect the graph and run relevant project checks; absence
  of textual conflict does not prove semantic correctness.
- After a push, check the command result and, when needed, `git ls-remote` for
  the exact destination ref. Local remote-tracking refs can be stale.
- For an original template push to main, check both CI jobs and compare the remote annotated tag's peeled commit with the pushed SHA. If publication fails, inspect the job and existing tags before retrying. Never move a published tag.
- After recovery, verify the rescued tree before replacing any current work.
- A clean working tree is not required if unrelated user changes existed before.

### 5. Report

State what changed, the branch/ref/commit involved, checks actually performed,
remaining conflicts or blockers, and whether anything was published. Never claim
a commit, push, recovered file, or passing check without observed evidence.

## Expected Output

Report the affected refs, working tree changes and remaining conflicts.

## Failure and Recovery

- Wrong repository or missing Git: establish the intended location/environment;
  do not initialize a new repository to silence an unrelated error.
- Conflicts: use the operation-specific resolve/continue or abort procedure.
- Detached/unborn HEAD: follow `references/branches.md` or `references/basics.md`.
- Rejected push/authentication: use `references/remotes.md`; preserve local work.
- Lost history: use reflog and rescue refs in `references/undo-and-recovery.md`.
- If required authorization is absent, complete useful inspection and report the
  exact pending operation instead of performing it implicitly.

## Examples

- “Explain these changes”: inspect diffs and summarize; do not stage or commit.
- “Commit the documentation changes”: inspect staged work, select only the requested
  changes, verify, commit, and report the resulting commit; do not push.
- “Find when this regression started”: inspect history, then use a reproducible
  bisect workflow if appropriate; do not rewrite unrelated history.
- “Change the page title”: this skill is unnecessary unless a Git task is also requested.
