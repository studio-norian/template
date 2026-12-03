# Independent Review Contract

Every review is one role, one run and one current candidate. A new factory run requires
new sessions for every role. Within a run, a role may continue its own session across
repair rounds, but never across roles or runs. A reused reviewer must re-examine the
complete current candidate and return a current verdict; previous verdicts, findings and
approvals never carry forward. Report the actual model/session IDs, round and tree hash
supplied by the coordinator. Examine the delta against the recorded base and relevant
surrounding code; do not review only a diff in isolation from callers or the spec. Each
reviewer reads the supplied spec, acceptance criteria, `uiRelevant` decision and
candidate diff; the coordinator includes those paths in the packet. Keep outputs
concise, actionable and evidence-linked.

Each report contains verdict (`pass`, `revise` or `blocked`), positive observations,
findings with severity/path/location/reproduction/expected correction, applicability
reason and verification evidence. All actionable findings block unanimity, including
low severity. A tool failure is `blocked`, never `pass`. Informational observations
without a requested correction belong in positives/notes, not concealed findings.
Only an evidenced violation of the spec, a project rule or concrete correctness,
security, accessibility or usability behavior is actionable. Personal style choices,
speculative risks and out-of-scope enhancements are optional notes, not vetoes.
Return each actionable finding with a stable ID, criterion IDs where applicable,
actual impact and a minimal verifiable correction. Do not demand abstractions by default.

## Role boundaries

| Role | Required inspection |
| --- | --- |
| Security | Input validation, trust boundaries, injection/XSS, secrets, storage/data exposure, native permissions/IPC and dependency changes as applicable. A different underlying model from the builder is recommended for diversity, but the same model is allowed. Separate reviewer sessions are required; a new run requires new sessions, while a role may continue within a run's repair rounds. |
| UX | Actor goal, step count and unnecessary friction, discoverability, understandable copy, navigation/back/cancel, feedback/error recovery, keyboard flow, consistency with actual product context, and applicable `how-design` content, hierarchy and state guidance for UI-relevant work. |
| UI | For UI-relevant work, exercise the running affected UI with computer/browser tools and image input. Inspect target sizes, light/dark, overflow, hierarchy, focus, controls, long/localized text, console errors and applicable `how-design` hierarchy, spacing, type, color, depth and finish guidance. Capture route/viewport/action/outcome and screenshots. |
| Consistency | Architecture/data ownership, conventions, readability, KISS/SOLID proportionality, meaningful comments, test quality, TDD evidence and the verifier's captured complete `npm run check:all` result with zero warnings. |

For UI-relevant work, UI/UX reviewers use [how-design](../../how-design/SKILL.md)
as the authoritative design rubric before judging. For non-UI work, they do not
load the full design rubric; they return the required applicability and
indirect-impact assessment. The rubric governs design intent, not implementation or
dependency requirements: keep Mantine, Lucide, Motion and i18next. Record material
findings and deviations in the existing evidence or description fields; do not add
template fields. A local skill-access failure is a documented limitation, not itself
evidence of a pass; the review may still pass on the other required evidence, but it
must not claim visual correctness or fabricate a finding. A deliberate, documented
deviation can still pass when the spec, project rules or verified accessibility
behavior justify it. Token or component ownership conflicts follow the skill's
[design system contract](../../how-design/references/design-system-contract.md).

The verifier executes checks; the consistency reviewer evaluates their evidence.
The publisher performs authorized Git transitions after approval. Neither executor
has a review vote or may repair the candidate.

For genuinely non-UI work, UX/UI still return a reasoned applicability assessment and
inspect any indirect UI consequences; they may pass with explicit evidence that the
visual surface is unaffected. For UI-relevant work, source inspection alone cannot
replace computer use. Use the browser skill before browser calls. Do not use application
actions against external/live accounts when isolated fixtures are sufficient.
Use [browser transport](browser-review.md) for direct use or reviewer-directed
coordinator relay. Relay preserves independent assessment; record who executed actions.

## Approver

Read all four complete reports, positive and negative, plus the spec and candidate.
Reject missing roles, stale trees/rounds, sessions reused across roles or runs, model
identity violations, unsupported evidence and unresolved findings. A majority or averaged score
is not approval. Do not quietly waive a review or change a negative verdict to positive.
Send one deduplicated repair list to the builder, retaining finding IDs and criterion
mapping. Conflicting findings need resolution against the spec, not arbitrary selection.

Approval applies only to the reviewed content. Hooks, formatters, conflict resolution,
spec updates or any later source changes invalidate it. Review again before publishing
the new tree. The CLI verifies supplied metadata; compare it with real harness/tool
results because model identity and screenshot authenticity are not cryptographically proven.

## Final report serialization

Return only the JSON object matching [the review template](../templates/review.json),
without prose, Markdown fences or extra metadata fields. Use the exact
[computer-use proof shape](artifacts.md) for browser evidence: `kind: "computer-use"`,
a string `viewport`, and singular `screenshot`/`screenshotSha256` per entry. Put
additional measured observations and raw-artifact paths in `description`; do not invent
alternate `browser`, `observed` or `screenshots` schemas. The coordinator binds actual
session metadata when it is unavailable to the child, without changing the verdict.
