# ADR-0004: Explicit six-model council deliberation

- Status: accepted
- Date: 2026-12-03
- Scope: Explicit multi-model research, decision review and planning; local council artifacts
- Authority: The user explicitly requested a council of six named models, a redactor brief, debate to deterministic unanimity, a report and an optional plan file, activated only by explicit request.
- Supersedes: none
- Superseded by: none

## Decision

Add an explicit-only `council` workflow. A redactor normalizes the request into a
structured brief; six independent members—DeepSeek V4.1 Flash, GPT-6 Luna, Qwen 3.8
Flash, GLM 5.3 Flash, MiMo V2.6 Flash and Claude Haiku 5.5—investigate and propose.
A redactor synthesizes one candidate, and every member votes on the same candidate hash.
Consensus requires six `approve` votes with no concerns. There is no majority,
abstention, proxy or model substitution. A bounded round budget (default four) records
`no-consensus` instead of forcing an answer. Only after consensus does the redactor
produce the final report and, when requested, a plan. The council is read-only and stores
local evidence under ignored `.council/`.

## Context

The user wants stronger decisions than a single model or a majority vote when a task is
genuinely disputed, researched or planned. Different model families contribute different
evidence and failure modes. The factory already separates implementation from independent
review; the council applies a similar independence principle to deliberation without
granting implementation or publication authority. [ADR-0005](0005-council-adversarial-opposition.md)
refines the member roles into five proposers and one opponent while retaining this
decision's core unanimity and read-only boundaries.

## Rationale

A shared candidate hash and six explicit approvals make agreement auditable and
deterministic. Independent first-round proposals reduce groupthink; anonymized concerns
support later debate without raw transcript leakage. A fixed roster and bounded rounds
prevent silent substitutions and unbounded cost. Read-only behavior preserves the
project's implementation and Git authority boundaries.

## Consequences

- Six members and multiple rounds increase latency and cost; four rounds is a guardrail.
- Model/session access is a prerequisite; the helper records identity but cannot prove
  honesty or actual provider execution.
- No consensus is a valid outcome and must not be presented as a decision.
- Council artifacts are local/ignored, not durable product documentation.
- Implementation still requires a separate authorized task, normally the factory or the
  ordinary development workflow.

## Revisit When

The model roster changes, a visual/computer-use council is required, the unanimity or
round-budget policy proves impractical, or council artifacts need a versioned home.
