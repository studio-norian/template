# Role Calibration

Read when changing a model/prompt or evaluating operational quality. Current
assignments and the edit workflow live in [models](models.md); keep the configured
low-cost selections unless measured capability limits justify a user-authorized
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

## Historical observations

These are small, manually inspected trials and capability observations. They establish
only what the described sessions did; they are not controlled repeated benchmarks,
billing evidence or proof that the current mix is optimal.

On 2026-11-25, the configured DeepSeek Flash UI child could not connect directly
(`browser.disconnected`), but successfully read real light/dark Settings screenshots
after coordinator-relayed interactions at 655×1175. Theme was restored. This establishes
image input plus relay capability, not complete UI coverage or an input-to-main pilot.
Its answer reversed the header theme-icon descriptions: image access is not proof of
perfect visual accuracy. Require grounded observations and additional evidence for
uncertain details.
The same day's fresh DeepSeek Flash security, approver, verifier and publisher scenario
trials correctly handled sibling-path traversal versus a text-only sink, stale/negative
reviews, failed child/latest gate captures, same-round GREEN retries, moved main and
pending hosted checks. These are small manually inspected instruction-following trials,
not controlled repeated benchmarks or proof of real publication. Security subsequently
changed to Luna by user selection; the other profiles remained unchanged at that time.
DeepSeek planning trials twice proposed `pnpm` rather than the documented npm commands;
the spec-writer low-cost profile was changed to Luna with the user's authorization to
choose similarly priced models. Do not interpret one successful retry as universal
reliability.
The fresh Luna retry inspected actual Items source, identified existing trimming and
missing clear action, used the documented npm test command and mapped tasks to criteria.
DeepSeek builder produced real assertion RED then GREEN in an ignored parser fixture;
the coordinator additionally checked 11 held-out inputs. UX distinguished required
failure recovery from optional autosave. Consistency identified mutation correctly but
invented a changed tree when explaining an older gate; its prompt now explicitly forbids
that inference. Retain these limitations rather than reporting every trial as flawless.

On 2026-11-20, one completed session per role/model used the supplied
[calibration cases](../benchmarks/cases.json). Eight review trials produced 18/18
correct verdicts across nine distinct cases, with no missed defects or false positives.
Observed session elapsed seconds (includes overhead; caches were not controlled):

| Role | Selected provisional model | Seconds | Comparator | Seconds |
| --- | --- | --- | --- | --- |
| Security | Haiku high | 5.325 | Qwen4 Max high | 25.263 |
| Consistency | Luna high | 4.165 | Qwen4 Max high | 19.665 |
| UX | Luna medium | 2.976 | Haiku medium | 3.890 |
| Approver | Luna high | 3.189 | Haiku high | 5.466 |
| Specification | Luna high | 8.699 | Qwen4 Max high | 40.357 |
| Builder | Luna high | 51.789 | Qwen4 Max high | 114.506 |

Both builders demonstrated assertion-based RED then GREEN and rejected 11 held-out
invalid parser inputs each. Specification review was manual: Luna's concise output
needs task-specific TDD detail; Qwen supplied richer cases but introduced unsupported
scope assumptions. Neither spec was accepted as a complete factory artifact.
Security correction suggestions were not uniformly optimal despite correct verdicts.

Raw final answers and allowlisted timing/token metadata remain in ignored
`.factory/benchmarks/2026-11-20/` (project root), not versioned session logs.
The collector is documented in the [command inventory](../../../commands.md#development-factory).
Reported cost was zero for every session; no billing or cheapest-model conclusion
follows. No controlled repeat, coordinator/executor comparison or successful direct
UI interaction was measured. MiniMax UI remains provisional; both its earlier child
and the Gemini Argon preflight were blocked by session browser attachment.
