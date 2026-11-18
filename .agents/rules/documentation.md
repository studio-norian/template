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
- Store rules in `.agents/rules/`, project docs in `.agents/docs/`, ADRs in
  `.agents/adr/`, and skill-specific resources beside their skill. Keep shared
  scripts and templates in `.agents/scripts/` and `.agents/templates/`.
- Give each rule one authoritative home. Reference it from workflows instead of
  duplicating it. Rules define constraints, skills define procedures, and ADRs
  preserve significant decision rationale.
- `.agents/docs/` documents the actual current project: implemented behavior,
  installed/configured integrations, existing commands, ownership and known limits.
  Verify claims against source/configuration; distinguish configured support from
  executed verification. Date environment-specific verification and audit evidence.
  Describe missing capabilities as current gaps, not promised future work. Keep
  proposals, hypothetical architectures and reusable implementation recipes in
  skills or decision records as appropriate. Replace obsolete state descriptions
  rather than accumulating a chronological log in current-state guides.
- Keep `AGENTS.md` as the entry point (context, short status, navigation/indexes).
  Put command inventories, library integration details, compatibility explanations
  and build procedures in `.agents/docs/`. README is a practical summary with links.
  Treat upstream skill reference snapshots as reference material, not project state;
  preserve their attribution and hashes instead of rewriting them to remove overlap.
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
