# Models, Fresh Context and Computer Use

OpenCode V2 profiles are registered in `.opencode/opencode.json` (project-root path).
Their system prompts point to individual role files rather than loading every role
as global instructions. The primary coordinator alone delegates; keep default nesting
depth and avoid a subagent recursively trying to spawn the factory. Keep the factory
skill advertised: in the current harness, hiding it with
`metadata.opencode/autoinvoke: false` removed it from the available catalog. Explicit
activation stays governed by `.agents/rules/core.md` and the `/factory` command; verify
explicit hidden loading in a harness before changing this setting.

## Editable cost profiles

Edit `.opencode/factory-models.json` (project root), then apply it with
`node scripts/configure-factory-models.mjs --write`. OpenCode reads the resulting
`.opencode/opencode.json`; the cost-profile file is project tooling, not a native
OpenCode configuration extension. Configuration reloads on save; existing sessions
retain their selected model. Start fresh sessions after changing assignments. Agent
system prompts are file substitutions: after editing a role or reference file, use
`/reload` or start a fresh session before relying on the new prompt; existing sessions
keep their original system prompt.

Every role's default tier is `low`. Coordinator, builder, UX, consistency, verifier,
publisher and approver use DeepSeek V4.1 Flash; spec writer, security and UI use GPT-6
Luna by user selection. The spec writer moved to Luna after repeated unsupported command
plans in DeepSeek calibration; this keeps base input/output cost lower for planning
(catalog rechecked 2026-11-25: Luna 0.10/0.50 versus Flash 0.15/0.60).
The user-selected reasoning mix is Flash `#max` for coordinator, consistency and
approver; Flash `#high` for builder, UX, verifier and publisher; Luna `#xhigh` for
specification and security; Luna `#high` for UI. The `deepseek-flash-high` and
`luna-high` catalog entries allow those low-cost variants without model overrides.
This mix is not a measured optimum. Flash offers `low`, `high` and `max`, not `xhigh`.
Each agent has three editable catalog keys in `models`:
`low`, `medium`, `high`. Change `tier` to select one, or set `modelOverride` to an
exact `opencode-go/model#variant` reference. An override takes precedence; reset it
to `null` to use the tier again. To use Luna in the low tier, set that agent's
`models.low` to `luna` (`#xhigh`) or `luna-high` (`#high`). Use `high` (not `hight`)
as the configuration spelling.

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
2026-11-25: DeepSeek Flash 0.15 input/0.60 output; Luna 0.10/0.50; DeepSeek Pro
0.66/1.98; Qwen4 Max 1.50/4.50; Kimi K3.1 Pro and Gemini Argon 2.00/10.00.
`high` is the highest-cost band among these selected Go presets, not a universal
maximum or quality ranking. Cache, long-context rates and token volume affect actual
cost; Luna's long-context tier differs. No automatic escalation or fallback is enabled.

Different builder/security models are recommended for diversity, not required.
Shared DeepSeek builder/security selection is supported without an exception.
Security `models.low` is set to `luna`; separate sessions per role and run remain
required regardless of model choice. The checked-in spec template mirrors the applied
profiles and `test:factory` verifies them together; saved specs remain historical
evidence. Populate new run models from the applied profiles.
UI still requires real image/browser capabilities; Luna's configuration is not
proof of those capabilities. Verify before a UI-relevant run; do not silently replace it.

At each run, discover current `opencode-go` IDs, account access and capabilities.
Record actual chosen IDs and any explicitly requested changes. Historical trial results
and capability observations live in [calibration](calibration.md#historical-observations);
they are evidence about previous defaults, not a benchmark of the current mix.

Prefer the configured cost choice; propose a different Go model only for demonstrated
reasoning/context/tool limits and apply it after user selection. A model change requires a
new session and recorded identity. Shared builder/security models, including identical
variants, must not block planning or approval. Do not silently change the configured
model for any role. Model/tool unavailability
is a blocker, not a positive review.

UI requires image understanding and real browser interaction, either directly in its
child session or through [reviewer-directed coordinator relay](browser-review.md).
Metadata alone does not prove compatibility. Verify screenshot reading and an actual
reversible interaction before relying on a transport for visual review.
If native OS UI cannot be controlled, report that coverage gap; do not substitute a
web screenshot for unverified native behavior. Use only authorized local test data.
Browser connections can be session-scoped: a working coordinator browser does not
prove its new child can connect. On a disconnected child session, stop its calls and
request coordinator relay. If neither connects, report the required desktop attachment
once; repeating calls cannot establish that missing connection.

When a harness exposes only generic subagents, launch `general` with the role file's
instructions and an explicit discovered model. Pass absolute worktree/artifact paths
and verify the child uses them. Named OpenCode profiles are the preferred integration,
but profile discovery is not assumed in every client. At the start of a run, every
reviewer spawn must omit any prior session ID. Within the run, a repair round may
continue the same role's session, but never another role's or another run's session;
a returned message in an old child is not a current review unless it re-examines the
complete new candidate and reports a new verdict.

## Context packet

A handoff contains only: run ID, role, worktree, base/candidate IDs, spec path/hash and
its `uiRelevant` decision, candidate diff or changed paths, task/criterion IDs, relevant
evidence paths, one role's contract, scoped doc/ADR/skill pointers and the required output
schema. Exclude other reviewers' findings until the approver stage. Never send the whole
parent conversation by default.
