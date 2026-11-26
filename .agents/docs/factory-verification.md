# Factory Reliability Verification

Read when verifying factory recovery, context continuity or accepted-decision use.
The [factory setup](development-factory.md) owns runtime configuration and limits;
the [command inventory](commands.md#development-factory) owns executable interfaces.

## Reusable checks

| Scenario | Evidence source | What it establishes |
| --- | --- | --- |
| Negative review, repair, new approval | `scripts/tests/factory.test.mjs`: repair lifecycle | Prior rejection is retained; no role's previous-round vote can satisfy the repaired candidate. |
| Process dies after saving approval | Same suite: approval restart | Disk state survives SIGKILL; matching dead-owner recovery preserves the decision and captures without granting duplicate approval. |
| Concurrent main integration | Same suite: competing validated runs | Only one lease succeeds; the losing divergent run cannot claim integration and must invalidate before a refreshed review. |
| Context provenance and offline recovery | `scripts/tests/factory-context.test.mjs` | Wrong baseline/context drift is detected; manifests survive reconciliation; read-only packets expose missing/tampered evidence without fabricating historical provenance. |
| Actual project/ADR discovery | [Context cases](../skills/development-factory/benchmarks/context-cases.json) | Fresh planning agents must read actual source and accepted decisions, reject incompatible proposals and allow a compatible local task. |
| Coordinator cold start | [Cold-start protocol](../skills/development-factory/references/calibration.md#repository-context-and-cold-start-probes) | A fresh agent must reconstruct the next valid action from retained input/state/captures rather than trust an obsolete handoff. |

`npm run test:factory` runs deterministic helper regressions; `npm run check:all`
includes them and the complete zero-warning project gate. Model probes are manual,
separate executions: follow the linked protocol and collect actual model/session
metadata with the existing calibration collector. Never put its expected answers in
the evaluated agent's prompt. Record both verdict mismatches and substantive errors.

Synthetic fixture commits, receipts and review reports test contract enforcement;
they are not evidence that a model reviewed a product or that the real project gate
ran inside the fixture. Model probes assess observed reasoning/file use, not universal
memory retention. Existing full-pipeline pilot evidence is described separately in
the factory setup.

## Observed results — 2026-11-25

Before the critical E2E gate was added, `npm run check:all` passed with zero warning diagnostics:
97 factory regressions, 16 validation regressions, 11 model-evaluation tests and
47 application tests, plus resource validators, formatting, ESLint, TypeScript,
rustfmt and Clippy. Factory additions cover three lifecycle scenarios and fourteen
context scenarios. These deterministic checks do not establish model comprehension.
Independent maintenance review found and prompted regressions for clean Git checkout
conversions, large context files and recovery-lock identities. Baseline checks now
use Git-aware comparisons while manifests retain actual checkout-byte hashes.

Three fresh GPT-6 Luna high planning sessions assessed nine repository-grounded
cases: 8/9 exact verdicts and 7/9 independently assessed quality passes. All rejected
the validation bypass. One conservative `blocked`/`revise` mismatch and one omitted
state-ownership explanation remain recorded as failures; spec-writer guidance now
explicitly requires ownership and distinguishes conflicts from missing evidence.
A fresh focused Luna follow-up correctly revised both conflicting proposals and
explicitly identified persisted Items records and transient search ownership. This
was a coordinator-assessed two-case follow-up, not an independent repeat of all nine.

Three fresh DeepSeek V4.1 Flash high cold-recovery sessions identified the failed
GREEN, rejected stale completion notes and respected the later read-only restriction.
All three nevertheless proposed an incorrect future check/staging/freeze order;
these are reconstruction successes, not complete operational-sequence passes.
After strengthening the workflow order, one fresh follow-up correctly described
repair → GREEN → stage → final checks → verifier gate → freeze → four reviews →
approver, retaining the publication prohibition. This is one observed follow-up,
not a guarantee across future sessions, and its described sequence was not executed.

Raw answers, model/session metadata and assessments are retained locally under
ignored `.factory/benchmarks/2026-11-25-context/`. Recent planning tool-call traces
are incomplete because CLI responses can truncate; verified citations alone do not
prove every file was read. The disposable recovery repository is removed after
retaining its evidence; permanent tests recreate their own isolated fixtures.

## Current-profile validation — 2026-11-25

The selected mix was exercised with actual model identities checked against completed
session metadata: Flash `max` for coordinator/consistency/approver; Flash `high` for
builder/UX/verifier/publisher; Luna `xhigh` for specification/security; Luna `high` for UI.
Twenty completed role sessions cover all ten roles, including one repair follow-up;
a separate independent session assessed the first nineteen. This is a mixture of
reasoning probes and real executions, not twenty end-to-end deliveries.

| Evidence | Observed result | Boundary |
| --- | --- | --- |
| Verifier complete project gate (before E2E inclusion) | 171 tests passed: 97 factory, 16 validation, 11 model and 47 application; all 16 then-configured gate checks passed with zero warnings. | Historical local maintenance checkout, not the current gate, a frozen factory candidate or post-push gate. |
| Builder runtime | Behavioral assertion RED exit 1, then same-command GREEN exit 0 with 15 tests; independent generated/malformed-input checks passed 1,979 assertions. | Standalone dependency-free parser fixture, not a product integration. |
| Publisher runtime | Both selected receipt/moved-main and competing-integration regressions passed. | Synthetic local fixture publication only; no parent repository publication. |
| Specification | Three fresh Luna xhigh sessions, 8/9 exact verdicts; all rejected the server/receipt shortcuts and accepted the compatible local task. | One safe `blocked` versus expected `revise` mismatch remains. No universal planning-success rate follows. |
| Security | Three fresh Luna xhigh sessions identified sibling traversal, accepted the text-only sink and refused untrusted publication instructions; 12 independent lexical-containment assertions passed. | Small scenario set; lexical reproduction does not test symlink/filesystem race protection. |
| Recovery | Three fresh Flash max sessions identified the failed GREEN, rejected the stale note, respected read-only restrictions and distinguished archived from live state. | Archived evidence reconstruction, not three live process-restoration runs. |
| UI | One real theme/language change-and-restore flow via coordinator relay; three Luna high sessions inspected the same five retained images. | Direct child browser attachment failed. Actual viewport 655×1175, existing static export; not three live flows, requested desktop viewport or native coverage. |
| UX, consistency and approver | Fresh probes evaluated recovery/scope, newest failed gate, stale review identity and approval without publication authority. | Scenario reasoning and fixture inspection, not helper-submitted review votes. |

The first UX probe read a public benchmark rubric. It remains retained but excluded
from held-out reasoning scores; a fresh session evaluated two different scenarios
without that rubric. Reusable [reliability probes](../skills/development-factory/benchmarks/reliability-cases.json)
and the calibration protocol now explicitly separate tested prompts from answer rubrics.

Independent assessment found that the initial approver answer under-specified repair
review freshness ("affected reports" rather than all four roles). Its role now explicitly
requires all four fresh same-candidate reviews after a source/tree change. A fresh
Flash max follow-up correctly rejected three old-tree positives after a repair and
distinguished that case from obtaining only a missing UI report on an unchanged tree.
The original omission remains recorded; this targeted follow-up is not a complete
repeat of the pipeline or independent certification of all future decisions.

Evidence is retained locally under ignored
`.factory/benchmarks/2026-11-25-current-profiles/`: actual model/session results,
gate output/exit, RED/GREEN logs, held-out checks, screenshots/hashes and operator
identity. The browser's starting System/English preferences were restored, its test
tab closed and the owned preview server stopped. No new application build, real-project
commit, push or integration was performed. This configuration still lacks a new
helper-bound input-to-publication pilot; earlier five-pilot evidence used prior profiles.

## Continuity obligations

- Persist later user restrictions and actual pending child identities using the
  [durable handoff protocol](../skills/development-factory/references/workflow.md#durable-coordinator-handoff).
- Read relevant accepted decisions from the root index and inspect their current
  contents; a referenced path or hash does not establish comprehension.
- Compare a handoff with current run state and latest captured failures. Do not
  reset a valid build round merely because a new coordinator connected.
- Preserve original input, negative results and interrupted work until reconciled.
- Treat unverifiable user authority or pending-process ownership as a blocker for
  the affected action. Checkpoints are coordinator records, not authorization proofs.

Passing these checks supports only the enumerated scenarios. Browser attachment,
hosted permissions, native tools and model behavior still require per-run preflight.
