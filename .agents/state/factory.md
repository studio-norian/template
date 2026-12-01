# Factory State

Read when running, resuming or maintaining the development factory.

## Current

- `/factory <input>` selects `factory-coordinator` and authorizes the scoped
  pipeline, including validated publication.
- Profiles and role models live in `.opencode/opencode.json`; edit
  `.opencode/factory-models.json` and apply with
  `node scripts/configure-factory-models.mjs --write`.
- Runs use isolated branches/worktrees under `.factory/`; state and evidence live
  under the Git common directory.
- Flow: spec, isolated TDD, verification, four fresh reviews, approval, then a
  hook-validated commit, push and integration.
- `test:factory` and `test:models` are part of `check:all`; `test:validation`
  covers hooks and validators.
- Five disposable AI-driven pilots on 2026-11-25 reached local bare-remote
  integration; no pilot feature was added to this repository.

## Limits

- Hosted publication, direct child desktop attachment and native visual review
  remain unverified.
- The helper checks evidence structure and Git identity, not model identity or the
  truth of a claim.
- Model access, transport, browser tools and remote permissions are per-run
  prerequisites.

## More

- Procedure: [development factory skill](../skills/development-factory/SKILL.md).
- Commands: [factory commands](../commands.md#development-factory).
