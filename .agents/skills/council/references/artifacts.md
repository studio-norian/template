# Council Artifacts

The council helper stores local run state under the ignored `.council/` directory. Do not
edit source, configuration or Git history from this directory; it is evidence/report
storage, not application code.

## Layout

```text
.council/<run-id>/
├── input.md                       # Original user input copy
├── state.json                     # Helper-owned state, identity, budget and telemetry
├── .lock                          # Short-lived per-run writer lock
├── brief.json                     # Redactor brief
├── proposals/
│   ├── deepseek.json
│   ├── luna.json
│   ├── glm.json
│   ├── mimo.json
│   └── haiku.json
├── challenge-0.json               # Opponent review of the five proposals
├── candidate-<round>.json         # Candidate and candidate hash (authoritative)
├── candidate-<round>.md           # Automatic readable preview, never hashed
├── rounds/<round>/challenge.json  # Opponent review of that candidate
├── rounds/<round>/votes/<member>.json
├── no-consensus.md                # Present after an operator abort or budget exhaustion
├── report.md                      # Final approved report
├── plan.md                        # Present only when the brief requires a plan
└── final.json                     # Audit manifest with artifact and config hashes
```

Keep the original input and all votes immutable. Do not overwrite a candidate or vote with
a different one; create the next round. A no-consensus run retains its proposals, votes,
last candidate and `no-consensus.md`, but has no approved final report/plan.

## Helper

Run from the project root:

```sh
node scripts/council.mjs init <input-file> <slug> [max-rounds]
node scripts/council.mjs preflight <id>
node scripts/council.mjs budget <id> <budget.json>
node scripts/council.mjs telemetry <id> <telemetry.json>
node scripts/council.mjs brief <id> <brief.json>
node scripts/council.mjs proposal <id> <member-id> <proposal.json>
node scripts/council.mjs challenge <id> <round> <challenge.json>
node scripts/council.mjs candidate <id> <round> <candidate.json>
node scripts/council.mjs vote <id> <round> <member-id> <vote.json>
node scripts/council.mjs abort <id> [reason]
node scripts/council.mjs status <id>
node scripts/council.mjs finalize <id> <report.md> [plan.md]
node scripts/council.mjs help
```

Mutating commands serialize through `.council/<id>/.lock`; a live owner blocks, while a
dead owner or an expired malformed lock is cleared. Do not delete a live lock manually.
`preflight` must run before the brief and records config/helper hashes plus any available
harness session metadata. `challenge` records the opponent review before each candidate and
before its votes; round `0` reviews the five proposals. `status` is read-only. `abort`
writes `no-consensus.md` and never produces a decision. `finalize` requires consensus,
preflight, unchanged config/helper hashes, five proposer proposals, a proposal challenge,
the final round challenge, six unique votes, no open blocking objection, intact artifact
hashes, the required report metadata and the approved plan when applicable. With
`COUNCIL_REQUIRE_HARNESS=1`, all six sessions must match local harness metadata. It writes
report/plan atomically and creates `final.json` with the audit manifest.

## Report and plan

Use [the report template](../templates/report.md) and [the plan template](../templates/plan.md)
when helpful. The report must reproduce the approved answer verbatim; the plan file must
reproduce the approved plan verbatim. Metadata may surround those blocks. Include:

- run, brief and candidate hashes;
- member/model/role/session vote table and round;
- opponent challenge hash, objections and resolutions;
- external local evidence source hashes frozen at proposal/vote time; run artifacts are
  covered by their own hashes and `state.json` is excluded as mutable;
- evidence and decision rationale;
- alternatives considered, risks, uncertainties and limits;
- plan path when applicable.

The final chat response contains the complete report. The artifact paths let the user
re-read the report/plan and inspect the votes.

## Retention and safety

- `.council/` is ignored and project-local; it is not synced by `template-sync`.
- Do not store secrets, credentials, raw provider payloads or unrelated session logs.
- Do not commit `.council/`; copy a report/plan into a versioned location only when the
  user explicitly asks for that deliverable.
- Keep a finalized or aborted run until its report has been reviewed and any required
  export is complete. Delete the run directory manually only after confirming no audit or
  follow-up needs it; the helper has no automatic TTL.
- Treat `final.json` as the local audit manifest, not as an external attestation. It binds
  the recorded artifact and config hashes but cannot prove provider execution.
- Preserve failed/no-consensus artifacts until the user resolves or cancels the question.
- The helper is local state/validation only; it does not invoke models, prove identity or
  replace actual subagent results. Identity remains declared unless the harness supplies
  independently verifiable session metadata.
