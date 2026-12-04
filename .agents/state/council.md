# Council State

Read when convening or maintaining the five-proposer council with one adversarial opponent.

## Current

- `/council <input>` selects `council-coordinator` and is the only explicit entry point;
  ordinary research or decision requests do not activate it.
- The redactor produces a normalized brief. Five proposers—DeepSeek V4.1 Flash, GPT-6
  Luna, GLM 5.3 Flash, MiMo V2.6 Flash and Claude Haiku 5.5—propose independently. Qwen
  3.8 Flash is the opponent: it reviews all five proposals, challenges each candidate with
  evidence-backed objections and votes with a bound `challengeHash`.
- Preflight validates the configured agents, exact models, coordinator shell/subagent
  allowlists, read/external-directory denials and session format. It records config/helper
  hashes and cross-checks sessions against the local OpenCode database when available.
  Finalize rejects a helper/config change; `COUNCIL_REQUIRE_HARNESS=1` requires all six
  sessions to match harness metadata. Identity remains declared/harness-observed, not
  provider-attested.
- A run is `consensus` only when all six members approve the same candidate hash with no
  concerns and the opponent challenge has no open blocking objection. The redactor must
  answer every prior objection in `objectionResponses`. There is no majority, abstention,
  proxy or model substitution. The default round budget is four; exhaustion or operator
  abort records `no-consensus`, not a decision.
- `scripts/council.mjs` owns local state, schemas, hashes, vote counts, locking, telemetry
  and finalization. Mutating commands serialize through a per-run lock. Finalize revalidates
  helper/config hashes, recorded brief/proposal/challenge/candidate/vote hashes, report
  metadata and the plan, writes an audit `final.json` manifest and enforces configured
  cost/token budgets.
- Local evidence quotes are checked against the cited file and line range; web evidence is
  recorded as unverified. The coordinator uses only the narrow helper shell allowlist and
  council subagents; it does not use web/browser or general subagents.
- Catalog base costs are 0.10–0.15 input and 0.28–0.60 output USD/M; MiMo is the cheapest
  output. Haiku's 100k context tier (0.50/2.50) is the main cost cliff; keep packets below
  100k and use `budget`/`telemetry` for per-run limits.
- The council is read-only: it never edits source, dependencies, configuration or Git
  history and never commits or pushes. If implementation is requested, it delivers a
  plan/report for a later task.

## Limits

- Model access, subagent sessions and structured output are per-run prerequisites. A
  member/model/session failure blocks the run; the helper validates config and declared
  sessions but does not prove provider identity or honest execution.
- No browser/image review by default; visual evidence or command results must be supplied
  as artifacts or recorded as limitations. Coordinator web/browser access is denied.
- Long candidate JSON lines can be truncated by a member's reader. Use a mechanically
  derived `candidate-<round>.md` preview and verify decisive strings against the
  authoritative JSON; the preview is not hashed.
- Local evidence is verified by file/line containment and the cited external source hash is
  frozen at proposal/vote time; finalize fails if a cited external source changed. Files
  under the run's `.council/` directory are covered by their own artifact hashes and are
  excluded from that external freeze; `state.json` is mutable by design. This does not
  prove the quote is sufficient, current or semantically decisive. Web sources remain
  unverified. If an external source must change, abort and start a new run.
- Six model sessions (five proposers plus one opponent) and multiple rounds increase
  latency and cost. Budget enforcement depends on supplied telemetry; `provider`,
  `estimated` and `unknown` costs are not equivalent.
- The per-run lock prevents local writer overlap; it is not a distributed lock or a
  transaction across external providers.
- `.council/` is local evidence, not versioned product documentation or a tamper-proof
  attestation. There is no automatic TTL or encryption; retention is manual.
- When the council evaluates its own design, the six votes and the opponent's objections
  are not independent assurance. Independent review remains a separate requirement.

## Verify

- `npm run test:council` covers consensus, revision, no-consensus, abort, plan retention,
  preflight, proposal/candidate challenges, required objection responses, blocking
  objections, local citation rejection, locking/concurrency, tamper rejection, telemetry
  and budget enforcement.
- `npm run test:models` checks the fixed roster and hardened council profiles.
- `npm run check:agents` validates the skill, roles, references and indexes.
- A live 5+1 run reached consensus in two rounds and finalized on 2026-12-03; it exercised
  preflight, five proposals, two opponent challenges, objection responses, six votes and
  `final.json`. Session token counts imply an estimated **0.249 USD base / 0.371 USD upper
  bound** for the six members plus redactor at catalog rates; the provider did not report a
  billed cost. Qwen's cache-heavy opponent role dominated, and Haiku/Luna crossed their
  context thresholds in the upper-bound scenario. Artifacts are local/ignored; this does
  not prove provider identity.
- A live run must run `preflight` and record actual sessions; no automated test proves
  provider access or model identity.
