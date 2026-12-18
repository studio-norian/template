# ADR Rules

## Scope
Read when evaluating significant architectural choices or creating, updating,
or replacing decision records.

## Recording Criteria
- Create an ADR only when **both** apply: the decision has substantial, lasting
  architectural or project-wide consequences, and its rationale or constraints
  cannot be recovered from code, configuration, existing docs, or another record.
- Preserve otherwise-lost reasoning, not a second inventory of project facts.
  Do not record routine edits, dependency versions, commands, file locations,
  status updates, or conventions already explained elsewhere. Link existing
  sources instead of duplicating them; omit the ADR if no unique context remains.

## Format and Lifecycle
- Use `.agents/templates/adr.md`. Store one decision per
  `.agents/adr/NNNN-short-title.md`, with a stable sequential `ADR-NNNN` ID.
  Derived projects reserve `app-NNNN-short-title.md` and `ADR-APP-NNNN` for their own sequence.
  Complete all fields; keep the record brief (usually 150–300 words).
- Use statuses `proposed`, `accepted`, `rejected`, or `superseded`. Mark accepted
  only with explicit user confirmation; identify its source in `Authority`.
  Never invent rationale, alternatives, approval, or historical dates.
- Use `none` for absent replacement relations; otherwise use a relative Markdown
  link such as `[ADR-0002](0002-replacement.md)` in each relationship field.
- Add the record's link, status, and read condition to the root ADR index. If an
  accepted decision is replaced, create a new record, link both via `Supersedes`
  and `Superseded by`, and update the old status and index; preserve its reasoning.
- Consult relevant accepted ADRs before changing architecture. If a request
  conflicts without explicitly replacing a decision, clarify with the user.
