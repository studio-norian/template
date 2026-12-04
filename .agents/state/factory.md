# Factory State

Read when running, resuming or maintaining the development factory.

## Current

- `/factory <input>` selects `factory-coordinator` and authorizes the scoped
  pipeline, including validated publication.
- Profiles and role models live in `.opencode/opencode.json`; edit
  `.opencode/factory-models.json` and apply with
  `node scripts/configure-factory-models.mjs --write`.
- OpenCode permissions deny source edits to the coordinator and worktree/session
  management to the builder and executors; reviewers deny shell/edit entirely.
- Runs use isolated branches/worktrees under `.factory/`; state and evidence live
  under the Git common directory.
- Flow: spec, isolated TDD, verification, four independent reviews (new sessions per
  run, reusable by role across repair rounds), approval, then hook-validated commits,
  push, integration and worktree cleanup.
- The verifier's latest exact-tree gate capture is the single validation for a delivery.
  The publisher seeds it with `batch <id> <gate-capture-id>`, may split delivery into
  multiple hook-validated commits, and the helper verifies the linear chain, final
  receipt and reviewed final tree; intermediate trees must be content subsets.
  `cleanup` removes the verified clean worktree and local branch while retaining
  artifacts.
- UI/UX reviewers apply the local `how-design` audit playbook for UI-relevant work;
  non-UI work gets an applicability assessment. Missing evidence is recorded, not
  claimed as a pass.
- `test:factory` and `test:models` are part of `check:all`; `test:validation`
  covers hooks and validators.
- Five disposable AI-driven pilots on 2026-11-25 reached local bare-remote
  integration; no pilot feature was added to this repository.

## Limits

- The default repair budget is two approver-requested rounds; exhaustion pauses the run
  until explicit user authorization extends it through `resume`.
- Hosted publication, direct child desktop attachment and native visual review
  remain unverified.
- The helper checks evidence structure and Git identity, not model identity or the
  truth of a claim.
- Model access, transport, browser tools and remote permissions are per-run
  prerequisites. Design criteria are local and govern review intent; Mantine
  remains the implementation source of truth.

## More

- Procedure: [development factory skill](../skills/development-factory/SKILL.md).
- Commands: [factory commands](../commands.md#development-factory).
