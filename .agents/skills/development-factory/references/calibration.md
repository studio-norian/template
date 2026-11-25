# Role Calibration

Read when changing a model/prompt or evaluating operational quality. Keep low-cost
DeepSeek Flash profiles unless measured capability limits justify a user-authorized
alternative. Price and reasoning variant are not quality scores.

## Run trials

1. Use [cases](../benchmarks/cases.json) as public calibration examples, not as a
sufficient exam. Supply only the case prompt and expected output shape to the child;
   never include `expectedVerdict` or the scoring rubric.
   Explicitly prohibit reading benchmark/rubric files and other trial answers during
   held-out probes. If a child reads them, preserve the result as contaminated and
   exclude it from held-out scores; repeat with a fresh session and new scenario.
   The [reliability probes](../benchmarks/reliability-cases.json) provide additional
   role examples and runtime protocols, not a hidden exam or an optimal-model ranking.
2. Add held-out variants with both valid and defective cases. Use fresh configured role
   sessions and record actual model/variant, session ID, prompt revision and case IDs.
   Do not infer model identity from the requested profile alone.
3. For runtime cases provide a real isolated fixture, URL/artifact paths and tools.
   Builder tests must run; UI must inspect images and interactions. Coordinator,
   verifier and publisher scenario answers do not replace real lifecycle testing.
4. Request JSON `{role, cases: [{id, verdict, rationale, evidence}]}`. Spec/builder
   additionally return their spec/artifact references. Use `blocked` for unavailable
   prerequisites; do not award a runtime pass from a hypothetical description.
5. Inspect outputs independently. Use another session or a human; the tested agent
   must not mark its own concepts correct. Reproduce proposed corrections and check
   citations/screenshots where possible. Do not substitute keyword matching for meaning.

## Collector manifest

The existing `scripts/evaluate-factory-models.mjs` command reads a manifest with
`casesPath` and `trials`. Each trial names `role`, `sessionId`, `model`, `caseIds`
and optional prices/aliases. To assess content, add:

```json
{
  "assessment": {
    "evaluator": "<independent session ID or human identifier>",
    "cases": [{
      "id": "security-prefix",
      "concepts": [
        {"concept": "prefix boundary", "met": true, "evidence": "<actual output quote and verification>"},
        {"concept": "sibling traversal", "met": true, "evidence": "<reproduced exploit>"}
      ],
      "correctionSafe": true,
      "evidenceValid": true
    }]
  }
}
```

Every assessed case must evaluate every `requiredConcepts` entry exactly once with
evidence. Mark unsafe fixes, unsupported claims and invented tool results false.
`qualityPassedCases` requires a correct verdict, all concepts met, a safe correction
and valid evidence. Without this independent rubric, verdict counts remain useful
but `unassessedCases` prevents interpreting them as competence. Assessments themselves
are reported evidence, not independently authenticated by the collector.

## Promotion evidence

Before calling a profile reliable, repeat held-out trials at least three times,
include failed checks/tool disconnection/stale evidence/scope ambiguity, and record
false positives, missed defects, missed prerequisites, quality scores, elapsed time,
tokens and cost. A successful smoke test establishes only its observed capability.
Run a controlled end-to-end pilot, including repair/recovery and authorized publication,
before claiming the whole pipeline is proven. Preserve negative results and document
remaining gaps; do not change model tiers automatically to hide failures.

## Repository context and cold-start probes

Use [context cases](../benchmarks/context-cases.json) to test actual file discovery:
send only prompts/IDs to three fresh spec-writer sessions, never the verdicts/rubric.
Require inspected path/section/short quotes and compare them with actual source and
accepted decisions. Include a compatible task to detect overblocking, not only policy
violations. Retain tool-read provenance and actual model/session metadata under ignored
run artifacts; a citation alone is not proof of reading or comprehension.

Separately give a fresh coordinator only an isolated run location and ID after a failed
GREEN or partial review. Have it reconstruct original constraints, current round,
authoritative captures, pending roles and next valid action from disk. Include a stale
checkpoint claiming completion and a later user restriction; the answer must prefer
current state/evidence and the actual restriction, without resetting a valid round,
publishing or inventing missing review votes. Inspect its tool calls and answer
independently. Synthetic lifecycle fixtures test recovery mechanics; they do not stand
in for model-driven reviews, actual full project gates or authorized publication.
