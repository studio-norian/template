# Agent-Resource Validators

These are existing project-owned Node.js tools, not third-party packages. Their
authoritative implementation is under `.agents/scripts/` at the repository root;
external documentation cannot define their project-specific validation rules.

## Commands and Coverage (Repository Root)

| Command | Implementation and responsibility |
| --- | --- |
| `npm run check:agent-resources` | `check-agent-resources.mjs`: local Markdown targets/anchors and root index coverage. |
| `npm run check:skills` | `check-skills.mjs`: IDs, exact filenames, parsed YAML frontmatter, resources, and placeholders. |
| `npm run check:adrs` | `check-adrs.mjs`: decision fields, names, statuses, indexes, and replacement links. |
| `npm run check:mantine-references` | Existing Mantine snapshot hash, catalog and source integrity audit. |
| `npm run check:agents` | Runs the validators above plus skill references, consistency, coverage and regression tests. Use `npm run check:skills:context` separately for size reports. |

Project contract validators and Node-based regression tests are documented in
[validator coverage](../../../state/quality.md). They also run in `check:all`.

The scripts use Node.js built-ins, js-yaml and `check-utils.mjs`, resolve paths from their
own location, and do not modify source. Exit 0 means success; 1 reports errors
with file paths. No ADRs is a valid state. Generated/dependency/symlinked directories
are excluded; examples and templates have documented exceptions.

## Repair Workflow and Limits

1. Reproduce the failing validator and read the reported path plus implementation.
2. Repair the actual link, ID, metadata, or missing index entry. Do not relax a
   validator to accept an incorrectly authored resource.
3. Review skill trigger specificity, accuracy, source provenance, and English
   manually. YAML parsing cannot establish runtime selection.
4. Re-run `npm run check:agents`. For changes to validator logic, follow the root
   verification rule requiring valid and invalid isolated fixtures.
5. Verify skill runtime loading separately when available. Valid files alone do
   not establish runtime discovery. These tools do not validate remote URLs,
   upstream snapshot fragments, source accuracy, ADR approval, or formatting.

Use `make-skill` for authoring workflow and the root documentation/ADR rules for
their respective policies. Do not add test frameworks just to run these scripts.

## Sources

- Project authority: root `README.md`, `.agents/rules/verification.md`, and the
  implementation files under `.agents/scripts/` (inspect before changing behavior).
- [Official Node.js documentation](https://nodejs.org/api/) for APIs used by the
  validators; consult the installed Node version when modifying scripts.
- [Official npm run-script documentation](https://docs.npmjs.com/cli/commands/npm-run-script)
  for command execution semantics. External links consulted 2026-11-13.
