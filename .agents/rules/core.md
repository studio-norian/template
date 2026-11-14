# Core Rules

## Scope
Always read before acting. Paths in rule files are project-root-relative unless
explicitly stated otherwise.

## Rules
- Create commits or push changes only when the user explicitly instructs it in
  a prompt. Never commit or push on the agent's own initiative.
- All commit messages must follow Conventional Commits without a scope:
  `type: description` or `type!: description` for breaking changes. For example,
  use `feat: add settings page`, never `feat(settings): add settings page`.
  Apply this convention to merge, squash, and revert commits as well.
- When commits are requested, split independent changes into cohesive commits by
  purpose (application, tooling/CI, native packaging, documentation, etc.), not by
  arbitrary file counts. Keep tightly coupled code/configuration together, order
  dependencies first, and validate each commit's exact tree. Do not include unrelated
  user work. A single commit is appropriate only for a single coherent change.
- Before any authorized commit, install the versioned hook with `npm run hooks:install`.
  The hook must pass all local checks, including Rust. Do not bypass it, disable it,
  or skip checks unless the user explicitly authorizes an exception. Resolve failures
  before committing; never automatically stage or stash unrelated work to satisfy it.
- If the validation hook fails, immediately inspect its diagnostics and attempt to
  fix the error or warning within the authorized scope, without waiting for another
  user instruction. Rerun the affected check, stage only the intended corrections,
  and retry the authorized commit through the complete hook. Continue until all
  checks pass without warnings; if progress requires unavailable access, an external
  dependency or a user decision, report the specific blocker and keep the commit blocked.
- Let the hooks generate `Local-Validation` trailers only after successful checks.
  Never fabricate a receipt or copy one to different content to skip CI.
- Every check in the commit gate must pass with zero warning diagnostics. A warning
  blocks the commit even if its tool exits successfully. Fix the cause; do not hide
  output, weaken checks or add blanket suppressions to obtain a passing result.
- Whenever adding a project command (npm script or reusable CLI entry point),
  register its invocation, purpose, prerequisites and side effects in
  `.agents/docs/commands.md` in the same change. Keep aliases explicit;
  update or remove entries when commands change, are renamed or are deleted.
  A command change is incomplete until this inventory matches the implementation.
- Work only within `template/` unless the user expands scope. Inspect existing
  files and preserve unrelated work; the parent workspace has other projects.
- Converse in the user's preferred language.
- Distinguish implemented functionality from planned work. Never report
  unperformed checks as passing.
- Do not store secrets or session logs in project agent resources.
- Load only rules, skills, references, docs, and ADRs relevant to the task.
