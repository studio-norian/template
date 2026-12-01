# Documentation Rules

## Scope
Read when creating or updating documentation, rules, skills, templates, or indexes.

## Rules
- Keep `AGENTS.md` Current State to a brief snapshot (at most five short bullets):
  essential functionality, major constraints and verification gaps. Put commands,
  versions, implementation details and history in their dedicated sections or guides.
- Write documentation in English. Keep agent context concise, clear, and complete;
  make human guidance easy to follow.
- Currently there is one project-owned `AGENTS.md` and one `README.md`, at the
  root. Additional files with either name are allowed when explicitly requested;
  validators must not impose a one-file limit.
- Root `README.md` is for humans; root `AGENTS.md` provides agent context and
  selective indexes. Use descriptive Markdown filenames for supporting content;
  skills use `SKILL.md`.
- Store rules in `.agents/rules/`, current app state in `.agents/state/`, ADRs in
  `.agents/adr/`, and skill-specific resources beside their skill. Keep shared
  scripts and templates in `.agents/scripts/` and `.agents/templates/`.
- Give each rule one authoritative home. Reference it from workflows instead of
  duplicating it. Rules define constraints, skills define procedures, and ADRs
  preserve significant decision rationale.
- Root `docs/` holds durable product and domain knowledge: concepts, user-facing
  behavior, requirements, policies, workflows and reference material. It is not a
  status log. Do not put commands, versions, verification evidence, implementation
  gaps or current-state descriptions there; those belong in `.agents/state/`.
- `.agents/state/` holds brief current state, one Markdown file per system and only
  for systems with durable facts to record. Cover implemented behavior, configured
  integrations, ownership and known limits; link to commands, skills or ADRs for
  procedures instead of copying them. Verify claims against source/configuration;
  distinguish configured support from executed verification. Date
  environment-specific verification and audit evidence. Describe missing
  capabilities as current gaps, not promised future work. Replace obsolete state
  rather than accumulating a chronological log.
- Keep `AGENTS.md` as the entry point (context, short snapshot, navigation and
  indexes). `.agents/commands.md` owns the command inventory; `.agents/state/` stays
  brief. Point to product knowledge in `docs/` only when it is relevant. README is a
  practical summary with links. Treat upstream skill reference snapshots as
  reference material, not project state; preserve their attribution and hashes
  instead of rewriting them to remove overlap.
- List every Markdown file in `.agents/state/` under the `State Index` in `AGENTS.md`
  and every Markdown file in `docs/` under the `Product Docs Index`, each with a
  concrete read condition. Read only the matching page; do not preload either
  directory.
- Update root context and affected indexes when project facts or resources
  change. Each index entry must state its path and when to read it.
- Optimize agent resources for progressive disclosure: concise entry points, explicit
  task triggers, scoped reference links and one authoritative home per fact/procedure.
  Keep detailed examples and upstream catalogs behind topic indexes. Describe scripts'
  prerequisites, effects and completion evidence so agents can execute them without
  guessing. Do not claim automatic context selection is guaranteed by Markdown files.
- Follow `.agents/rules/adr.md` before creating or modifying decision records.
- For documentation-only changes, review accuracy, English, scope, local links,
  and obsolete references; application builds are unnecessary.
- Run `npm run check:agents` after changing agent resources or their indexes.
