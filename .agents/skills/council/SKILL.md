---
name: council
description: Convene an explicitly requested five-proposer council with one adversarial opponent to investigate, debate and reach a deterministic unanimous report, with a plan file when the request is to generate something. Use for council requests, multi-model deliberation, decision review or planning debate.
---

# Council

## Purpose and Prerequisites

Coordinate a redactor, five independent proposers, one adversarial opponent and a
deterministic unanimity protocol. The council is read-only: it investigates, debates, and
produces a report or a report plus plan. It never edits application source, dependencies or
Git history and never commits or pushes.

This skill is explicit-only: `/council` or a direct user request must activate it.
Ordinary research, review or decision requests do not. It requires a primary coordinator
capable of spawning subagents, access to all six configured models and the local
`council` helper. A Markdown file or the helper alone does not execute AI work.

Read root instructions, the [council state](../../state/council.md), and the task's
applicable rules. Verify actual model access and session capabilities before promising
completion. Do not substitute a model or silently continue when one is unavailable.

## Selective References

| Resource | Read when |
| --- | --- |
| [Workflow](references/workflow.md) | Starting a council, running rounds or handling disagreement. |
| [Protocol](references/protocol.md) | Preparing briefs, proposals, candidates, votes or the final report/plan. |
| [Models](references/models.md) | Checking the five-proposer/opponent roster, sessions, capabilities or model failures. |
| [Artifacts](references/artifacts.md) | Using the helper, inspecting state or retaining reports and plans. |

Roles live in `roles/` and are loaded individually by OpenCode profiles. Templates live
in `templates/`. Resolve role and reference links relative to this skill; application
paths and helper commands are project-root-relative.

## Coordinator Procedure

1. Confirm that the user explicitly requested the council and that the request is a
   decision, report, review or plan, not an implementation task. Normalize the input and
   create a run with `node scripts/council.mjs init <input-file> <slug> [max-rounds]`.
   Run `preflight` before the brief and record `budget` first when the user set cost/token
   limits.
2. Delegate the brief to a new redactor session. It must produce a complete brief with
   objective, audience, deliverable, scope, success criteria, constraints and research
   questions. Validate it with `brief`; a blocking question pauses the run.
3. Launch the five proposers—`deepseek`, `luna`, `glm`, `mimo` and `haiku`—in separate new
   sessions with the exact roster models. Round 1 proposals are independent: do not send
   one proposer another proposer's proposal or conclusion. Require evidence and a complete
   proposal per proposer.
4. After all five proposals, launch opponent `qwen` with the brief and all proposals.
   Record its round-0 `challenge`; it must challenge assumptions, evidence and unresolved
   cases with concrete evidence. The redactor then synthesizes a candidate and answers
   every objection in `objectionResponses`.
5. Before votes, record the opponent's challenge for the candidate round. Then dispatch the
   same candidate and the brief to all six members. The opponent must bind the current
   `challengeHash`; proposers must not. Never send raw transcripts or ask members to
   reconcile privately.
6. Continue revision rounds while there is concrete progress. A candidate is approved only
   when all six members vote `approve` for the same candidate hash and the opponent
   challenge has no open blocking objection. A majority, abstention, proxy vote or model
   substitution is never consensus.
7. After consensus, have the redactor draft the report and, when applicable, the plan.
   Record telemetry for model calls when available. Finalize with the helper; it revalidates
   artifact hashes, report metadata and the budget, then writes `final.json`. Return the
   report and artifact paths. At the round budget the helper writes `no-consensus.md`; on
   an unrecoverable missing vote, use `abort` to write it. Report `no-consensus` with
   positions; do not present a decided answer.

## Agreement Contract

- The roster is fixed: five proposers—DeepSeek V4.1 Flash, GPT-6 Luna, GLM 5.3 Flash,
  MiMo V2.6 Flash and Claude Haiku 5.5—and opponent Qwen 3.8 Flash.
- Five proposer proposals, one proposal challenge, one challenge per candidate round, six
  unique sessions and six votes for one candidate hash.
- `approve` requires `concerns: []` and evidence. `revise` requires at least one concrete
  concern. `blocked` prevents consensus. The opponent cannot approve with an open blocking
  objection and must bind the current `challengeHash`.
- Local evidence quotes are checked against their cited file and line range; URLs are
  recorded as unverified. The coordinator must not present unverified web content as
  corroborated.
- The helper validates shape, configured agents, session format, artifact hashes and
  report metadata; the coordinator validates actual sessions and model use. Neither proves
  that a model or report is honest or complete; identity remains declared, not attested.
- Default budget: four rounds. Exhaustion records `no-consensus`; it never manufactures a
  decision.

## Completion and Failure

Success requires preflight, a complete brief, five independent proposer proposals, a
proposal challenge, at least one candidate, a challenge for the approved round, six
unanimous approvals of the same candidate hash, no open blocking objection, intact artifact
hashes, a finalized report with the required metadata, and a plan file when the brief
requires one. A no-consensus run may deliver a disagreement report but not a final answer.

Stop on missing invocation authority, unavailable model/session, failed preflight,
contradictory requirements, missing evidence needed for a decision, exceeded budget, or
repeated no-progress findings. Preserve `.council/<id>/` artifacts and report the concrete
blocker. Do not edit source, commit, push, install packages or use a council run to
authorize implementation.
