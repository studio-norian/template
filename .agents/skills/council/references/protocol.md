# Council Protocol

The helper validates exact fields and identities; unknown fields are rejected. The
coordinator must still inspect substance, sessions and actual tool results.

## Preflight and identity

Run `preflight` after `init` and before the brief. It validates the fixed roster, the
configured `council-coordinator`, `council-redactor` and six `council-member-*` agents,
their exact models, the coordinator shell allowlist, the subagent allowlist and the
read/external-directory denials. It records the config hash, the helper hash and a declared
identity mode. When sessions already exist, it cross-checks them against the local
OpenCode session database and records the result under `identity.harness`.

The helper cannot prove which provider executed a session. It requires six unique session
IDs matching `ses_<alphanumeric>` where sessions are present and at finalization. A run
without preflight cannot record a brief or finalize. `finalize` rejects a helper or config
change since preflight. Set `COUNCIL_REQUIRE_HARNESS=1` to require all six sessions to
match the local harness metadata; without that variable, missing harness metadata is
reported as declared/partial, not as attestation. Do not substitute a model, reuse a
session or claim verified identity when the harness did not provide it.

## Brief

```json
{
  "normalizedRequest": "The request rewritten as a precise decision question.",
  "objective": "The outcome the council must decide or explain.",
  "audience": "Who will use the report.",
  "deliverable": "report",
  "scope": ["Included question or surface"],
  "nonGoals": ["Explicitly excluded work"],
  "constraints": ["Project rule or limitation"],
  "successCriteria": ["Observable condition for a good answer"],
  "assumptions": [],
  "researchQuestions": ["Question the members must investigate"],
  "evidencePaths": ["path/to/source-or-doc"],
  "outputFormat": "Markdown report with rationale, risks and limitations",
  "blockingQuestions": []
}
```

`deliverable` is `report` or `plan`. A `plan` deliverable requires an approved plan file
in addition to the report. `blockingQuestions` must be empty; a blocking ambiguity stops
before the helper brief is recorded.

## Proposer

The five proposers are `deepseek`, `luna`, `glm`, `mimo` and `haiku`. `qwen` is the
opponent and does not submit a proposal.

```json
{
  "memberId": "deepseek",
  "model": "opencode-go/deepseek-v4.1-flash",
  "sessionId": "<actual member session ID>",
  "briefHash": "<recorded brief hash>",
  "answer": "The proposer's proposed answer in Markdown.",
  "plan": "Optional; required for a plan deliverable.",
  "rationale": "Why this answer follows from the evidence.",
  "evidence": [
    {
      "source": "path/or/url",
      "quote": "Exact observed excerpt or result",
      "supports": "The specific claim it supports"
    }
  ],
  "assumptions": [],
  "risks": [],
  "openQuestions": [],
  "confidence": "high"
}
```

`confidence` is `high`, `medium` or `low`. Evidence must be nonempty. A proposer must not
invent a citation or claim a check it did not run.

## Opponent challenge

The opponent receives the brief, all five proposals and, for later rounds, the current
candidate and its own prior objections. It does not propose the answer.

```json
{
  "memberId": "qwen",
  "model": "opencode-go/qwen3.8-flash",
  "sessionId": "<opponent session ID>",
  "briefHash": "<recorded brief hash>",
  "round": 0,
  "candidateHash": null,
  "summary": "Overall adversarial assessment.",
  "objections": [
    {
      "id": "OBJ-1",
      "target": "proposal:deepseek",
      "severity": "blocking",
      "description": "What is missing or inconsistent.",
      "evidence": [
        {
          "source": "path/or/url",
          "quote": "Exact observed excerpt or result",
          "supports": "The specific claim it supports"
        }
      ],
      "requiredChange": "Minimal concrete correction.",
      "status": "open",
      "resolution": "Optional while open; required for resolved or rejected."
    }
  ],
  "confidence": "high"
}
```

`round` is `0` for the review of the five proposals and the current candidate round for a
later challenge. `candidateHash` is `null` for round 0 and the current candidate hash
otherwise. `severity` is `blocking`, `major` or `minor`; `status` is `open`, `resolved` or
`rejected`. Evidence must be nonempty and local citations are verified. Empty `objections`
is valid and means the opponent found no objection it can support. A later challenge must
reuse the `id` of every objection from the immediately preceding challenge and mark it
`open`, `resolved` or `rejected`; do not silently drop an objection.

For local sources, `source` is a project-relative path with an optional line range
(`path/to/file:12-18`). The helper reads the file and requires `quote` to occur in the
selected lines; an expanded range list (`file:1-2,10-12`) is also accepted. A source that
is a URL is accepted as `web-unverified`. Local evidence is `local-verified`. The helper
records the file hash and finalization fails if a cited external source changes after the
proposal or vote. Files under the run's `.council/` directory are excluded from that
external freeze because they are covered by their own artifact hashes; `state.json` is
mutable by design. The helper cannot prove that a web page is still available or
authoritative.

## Candidate

```json
{
  "briefHash": "<recorded brief hash>",
  "answer": "The single synthesized answer in Markdown.",
  "summary": "Short statement of the candidate decision.",
  "plan": "Optional; required for a plan deliverable.",
  "rationale": "Why the candidate resolves the proposals and concerns.",
  "objectionResponses": [
    {
      "id": "OBJ-1",
      "response": "How the candidate addresses the objection.",
      "status": "resolved"
    }
  ]
}
```

`objectionResponses` must cover every objection in the immediately preceding opponent
challenge, with `status` `resolved` or `rejected`. It is empty only when that challenge had
no objections. The helper hashes canonical JSON of `{briefHash, answer, plan}` (plan is
`null` when absent). That `candidateHash` is the binding identity every member must
approve. `summary`, `rationale` and `objectionResponses` are non-binding context outside
that hash; the final manifest also records a hash of the complete candidate artifact. Do
not edit a candidate after its hash is recorded; create the next round.

## Vote

```json
{
  "memberId": "deepseek",
  "model": "opencode-go/deepseek-v4.1-flash",
  "sessionId": "<same member session ID>",
  "candidateHash": "<current candidate hash>",
  "challengeHash": "<required for the opponent; omitted by proposers>",
  "verdict": "approve",
  "rationale": "Why the candidate is or is not acceptable.",
  "evidence": [
    {
      "source": "path/or/url",
      "quote": "Exact observed excerpt or result",
      "supports": "The specific claim it supports"
    }
  ],
  "concerns": [],
  "confidence": "high"
}
```

- `approve`: `concerns` must be empty; evidence is required.
- `revise`: at least one concern is required; evidence is required.
- `blocked`: evidence may be empty; the rationale must state the missing access or
  evidence.

The opponent's vote must include `challengeHash` for the current round and cannot be
`approve` while its challenge has an `open` `blocking` objection. A proposer vote must omit
`challengeHash`. A concern is `{id, description, requiredChange}`. A vote must match the
current candidate hash. The helper rejects duplicate members, changed sessions, malformed
session IDs, model substitution and stale hashes.

## Deterministic unanimity

Consensus exists only when:

1. The five proposers have submitted proposals for the brief.
2. The opponent challenge for the current round exists and names the same
   `candidateHash`.
3. All six members have votes for the current candidate.
4. Every vote is `approve` with no concerns.
5. Every vote names the same `candidateHash`.
6. The opponent challenge has no `open` `blocking` objection.

No majority, weighted score, abstention, proxy, missing vote or model substitution is
consensus. A `revise` or `blocked` keeps the run open until the round budget. At the
budget, an operator `abort`, or an unrecoverable missing-vote situation, the helper
records `no-consensus`; do not finalize a decision.

## Report and plan contract

The final report must include:

- the approved answer verbatim under an explicit heading;
- the candidate hash and brief hash;
- the approved round and final vote table with member label, model, role and session;
- the opponent challenge record and how each objection was resolved or rejected;
- the evidence and reasoning that survived debate;
- risks, residual uncertainty and limitations;
- the plan path when the deliverable includes a plan.

The plan file must contain the approved plan verbatim and may add ordered tasks,
dependencies, acceptance criteria and verification steps. Finalize re-reads the brief,
proposals, candidates and votes; it rejects a recorded hash mismatch and a report lacking
the required metadata. It writes the report/plan atomically and creates `final.json` with
the audit manifest. Formatting may wrap the text, but do not rewrite the approved content.

A budgeted run records telemetry before finalization. `finalize` rejects cost or token
usage above the configured budget; missing telemetry blocks a budgeted finalization.
