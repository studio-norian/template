# ADR-0005: Council adversarial opposition

- Status: accepted
- Date: 2026-12-03
- Scope: Council role composition, proposal challenge and unanimity contract
- Authority: The user explicitly requested reducing the debating agents and adding one opponent that challenges every agent and forces a single agreed answer; the five-proposer plus one-opponent form was selected from that request.
- Supersedes: none
- Superseded by: none

## Decision

Keep the six fixed models but split their roles: five proposers—DeepSeek V4.1 Flash,
GPT-6 Luna, GLM 5.3 Flash, MiMo V2.6 Flash and Claude Haiku 5.5—submit independent
proposals, while Qwen 3.8 Flash is the opponent. The opponent reviews all five proposals,
then challenges each candidate with evidence-backed objections. The redactor must answer
every objection in the next candidate, and the opponent cannot approve while a blocking
objection remains open. Consensus still requires all six members to approve the same
candidate hash, with no open blocking objection.

## Context

The previous council used six independent proposers and a redactor. It provided broad
model diversity but no dedicated adversarial role, so unsupported assumptions could survive
into the candidate. The user asked whether fewer proposers plus an opponent would improve
the result, and explicitly requested applying the most contributive form.

## Rationale

Five proposers preserve most of the model diversity of the six-model roster while creating
one dedicated critic. Keeping the opponent as one of the fixed models avoids a seventh
model and preserves the existing roster and session accounting. Separating proposal,
synthesis and opposition avoids a critic that synthesizes its own candidate. Requiring
evidence, a severity and a concrete required change prevents unlimited “challenge
everything” loops; a blocked objection has a narrow, evidence-based veto rather than a
general veto.

## Consequences

- Each run uses five proposer sessions plus one opponent session; the redactor remains
  separate.
- The helper adds a challenge artifact for the proposals and for each candidate, plus
  objection responses in candidates.
- The opponent can delay consensus with an open blocking objection, but only with verified
  evidence and a minimal required change.
- The round budget still terminates unresolved deliberation as `no-consensus`.
- The opponent role is fixed to Qwen 3.8 Flash; changing it requires an explicit roster
  decision.

## Revisit When

The opponent role proves too dominant or too weak, the five-proposer cost is unjustified,
the challenge/objection contract needs a different stopping rule, or the model roster
changes.
