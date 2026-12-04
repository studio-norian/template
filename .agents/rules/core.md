# Core Rules

## Scope
Always read before acting. Paths in rule files are project-root-relative unless
explicitly stated otherwise.

## Rules
- Use the development factory only when the current user prompt explicitly requests
  it (including `/factory`). Ordinary development requests do not activate it, and
  a previous factory run does not authorize starting or resuming one implicitly.
- Use the council only when the current user prompt explicitly requests it (including
  `/council`). Ordinary research, review or decision requests do not activate it, and a
  previous council run does not authorize another implicitly. The council is read-only;
  implementation and Git authority remain separate.
- Create commits or push changes only when the user explicitly instructs it in
  a prompt. Never commit or push on the agent's own initiative.
- All commit messages must follow Conventional Commits without a scope:
  `type: description` or `type!: description` for breaking changes. For example,
  use `feat: add settings page`, never `feat(settings): add settings page`.
  Apply this convention to merge, squash, and revert commits as well.
- When commits are requested, split independent changes into cohesive commits by
  purpose (application, tooling/CI, native packaging, documentation, etc.), not by
  arbitrary file counts. Keep tightly coupled code/configuration together, order
  dependencies first, and do not include unrelated user work. For a multi-commit change
  set, stage the complete set and run `npm run validate:batch` once; commit the subsets
  without rerunning `check:all`. Intermediate commits must contain only content that
  survives unchanged into the final tree. A single commit is appropriate only for a
  single coherent change.
- Before any authorized commit, install the versioned hook with `npm run hooks:install`.
  The hook must pass all local checks, including Rust. For a batch, the hook reuses the
  batch receipt for intermediate commits and writes the final tree-bound receipt only on
  the final commit. Do not bypass it, disable it, or skip checks unless the user
  explicitly authorizes an exception. Resolve failures before committing; never
  automatically stage or stash unrelated work to satisfy it.
- If the validation hook fails, immediately inspect its diagnostics and attempt to
  fix the error or warning within the authorized scope, without waiting for another
  user instruction. Rerun the affected check, stage only the intended corrections,
  and retry the authorized commit through the complete hook. Continue until all
  checks pass without warnings; if progress requires unavailable access, an external
  dependency or a user decision, report the specific blocker and keep the commit blocked.
- Let the hooks generate `Local-Validation` trailers only after successful checks.
  In a batch, only the final commit receives the trailer; never fabricate a receipt or
  copy one to different content to skip CI.
- Every check in the commit gate must pass with zero warning diagnostics. A warning
  blocks the commit even if its tool exits successfully. Fix the cause; do not hide
  output, weaken checks or add blanket suppressions to obtain a passing result.
- Whenever adding a project command (npm script or reusable CLI entry point),
  register its invocation, purpose, prerequisites and side effects in
  `.agents/commands.md` in the same change. Keep aliases explicit;
  update or remove entries when commands change, are renamed or are deleted.
  A command change is incomplete until this inventory matches the implementation.
- Work only within `template/` unless the user expands scope. Inspect existing
  files and preserve unrelated work; the parent workspace has other projects.
- Converse in the user's preferred language.
- Distinguish implemented functionality from planned work. Never report
  unperformed checks as passing.
- Do not store secrets or session logs in project agent resources.
- Load only rules, skills, references, docs, and ADRs relevant to the task.

## Selective Context and Autonomous Execution

- Start from the root indexes and the requested outcome, not a recursive read of
  `.agents/`. Search the owning source directory first; widen only when evidence
  crosses a boundary. Exclude dependency/generated trees from broad searches unless
  the task specifically needs their implementation or version-matched documentation.
- Load a skill's entry point before its references. Use topic indexes to select pages;
  do not load entire catalogs or linked dependency skills merely because they exist.
  Reuse context already loaded unless it changed or the next step needs more detail.
- Read component-local instructions before changing that component. Follow ancestor
  instructions and keep local context scoped; do not copy repository-wide rules into it.
- Treat source/configuration as evidence of current implementation, skills as reusable
  procedures, docs as current project facts and ADRs as decision rationale. Resolve a
  discrepancy before relying on it; update stale owned guidance within the task's scope.
- Continue the authorized task through implementation and required verification using
  documented commands. Ask only when a missing decision/access or unresolved ambiguity
  affects the outcome. Autonomy does not authorize unrelated edits, dependencies,
  builds, commits or pushes beyond the user's request and project rules.
