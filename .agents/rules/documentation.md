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
- Keep `AGENTS.md` as the entry point (context, short status, navigation/indexes).
  Put command inventories, library integration details, compatibility explanations
  and build procedures in `.agents/docs/`. README is a practical summary with links.
  Treat upstream skill reference snapshots as reference material, not project state;
  preserve their attribution and hashes instead of rewriting them to remove overlap.
- Update root context and affected indexes when project facts or resources
  change. Each index entry must state its path and when to read it.
- Follow `.agents/rules/adr.md` before creating or modifying decision records.
- For documentation-only changes, review accuracy, English, scope, local links,
  and obsolete references; application builds are unnecessary.
- Run `npm run check:agents` after changing agent resources or their indexes.
