# Models, Fresh Context and Computer Use

OpenCode V2 profiles are registered in `.opencode/opencode.json` (project-root path).
Their system prompts point to individual role files rather than loading every role
as global instructions. The primary coordinator alone delegates; keep default nesting
depth and avoid a subagent recursively trying to spawn the factory.

## Editable cost profiles

Edit `.opencode/factory-models.json` (project root), then apply it with
`node scripts/configure-factory-models.mjs --write`. OpenCode reads the resulting
`.opencode/opencode.json`; the cost-profile file is project tooling, not a native
OpenCode configuration extension. Configuration reloads on save; existing sessions
retain their selected model. Start fresh sessions after changing assignments.

Every role, including the coordinator, defaults to `low` with DeepSeek V4.1 Flash
at the user's request. Each agent has three editable catalog keys in `models`:
`low`, `medium`, `high`. Change `tier` to select one, or set `modelOverride` to an
exact `opencode-go/model#variant` reference. An override takes precedence; reset it
to `null` to use the tier again. To use Luna at low cost, set that agent's
`models.low` to `luna`. Use `high` (not `hight`) as the configuration spelling.

Example agent selection:

```json
{
  "tier": "low",
  "modelOverride": null,
  "models": { "low": "luna", "medium": "deepseek-pro", "high": "kimi-pro" }
}
```

Cost levels are independent of reasoning variants: `low` cost can select a model
whose reference ends in `#high`. Catalog prices are USD per million tokens, observed
2026-11-20: DeepSeek Flash 0.15 input/0.60 output; Luna 0.10/0.50; DeepSeek Pro
0.66/1.98; Qwen4 Max 1.50/4.50; Kimi K3.1 Pro and Gemini Argon 2.00/10.00.
`high` is the highest-cost band among these selected Go presets, not a universal
maximum or quality ranking. Cache, long-context rates and token volume affect actual
cost; Luna's long-context tier differs. No automatic escalation or fallback is enabled.

Different builder/security models are recommended for diversity, not required.
The uniform DeepSeek default is supported without an exception or selection change.
Optionally set security `models.low` to `luna`; separate fresh sessions remain required
regardless of model choice. Spec templates and saved specs are examples/historical selections,
not live profile configuration; populate new run models from the applied profiles.
UI still requires real image/browser capabilities; DeepSeek's configuration is not
proof of those capabilities. Verify before a UI-relevant run; do not silently replace it.

At each run, discover current `opencode-go` IDs, account access and capabilities.
Record actual chosen IDs and any explicitly requested changes. The calibration below
is historical evidence for the previous defaults, not a benchmark of DeepSeek Flash.

Prefer the configured cost choice; propose a different Go model only for demonstrated
reasoning/context/tool limits and apply it after user selection. A model change requires a
new session and recorded identity. Shared builder/security models, including identical
variants, must not block planning or approval. Do not silently change the configured
model for any role. Model/tool unavailability
is a blocker, not a positive review.

UI requires BOTH image understanding AND working browser/computer tools in its child
session. Metadata alone does not prove computer-use compatibility. Verify it can open
the run's page, inspect a screenshot and interact before dispatching a visual review.
If native OS UI cannot be controlled, report that coverage gap; do not substitute a
web screenshot for unverified native behavior. Use only authorized local test data.
Browser connections can be session-scoped: a working coordinator browser does not
prove its new child can connect. The UI child must successfully open/snapshot its own
assigned page. On a disconnected child session, report the required desktop attachment
once and stop; repeating calls cannot establish that missing connection.

When a harness exposes only generic subagents, launch `general` with the role file's
instructions and an explicit discovered model. Pass absolute worktree/artifact paths
and verify the child uses them. Named OpenCode profiles are the preferred integration,
but profile discovery is not assumed in every client. Every reviewer spawn must omit
the prior session ID; returning a new message in an old child is not clean context.

Context packet: run ID, role, worktree, base/candidate IDs, spec path/hash, one role's
contract, scoped doc/ADR/skill pointers and output schema. Exclude other reviewers'
findings until the approver stage. Never send the whole parent conversation by default.

## Measured calibration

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
The collector is documented in the [command inventory](../../../docs/commands.md#development-factory).
Reported cost was zero for every session; no billing or cheapest-model conclusion
follows. No controlled repeat, coordinator/executor comparison or successful direct
UI interaction was measured. MiniMax UI remains provisional; both its earlier child
and the Gemini Argon preflight were blocked by session browser attachment.
