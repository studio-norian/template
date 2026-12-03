# Sources and Verification Scope

Official OpenCode V2 references consulted 2026-11-18:

- [Agents](https://opencode.ai/v2/docs/agents): profile locations, modes, system prompts,
  model references, permissions and child-session context.
- [Configuration](https://opencode.ai/v2/docs/config): project config, file substitution
  and reload behavior. Role prompts are file references, not global instruction globs.
- [Commands](https://opencode.ai/v2/docs/commands): argument templates and primary-agent
  selection. Factory input is plain prompt data; no shell interpolation blocks are used.
- [OpenCode Go](https://opencode.ai/v2/docs/go): provider IDs, availability and access.
- [Permissions](https://opencode.ai/v2/docs/permissions): last matching rule wins.
  Reviewers deny built-in shell/edit access; executors deny worktree/session tools, and
  the coordinator's source edits are path-denied. MCP actions have separate names, so
  built-in edit/shell rules alone are not a sandbox for every external tool.
- [Go model metadata](https://opencode.ai/inference/go/v1/models): tool/image capability
  and canonical model identity. Recheck at invocation because the catalog changes.

The orchestration/TDD/review contracts are project-specific procedures derived from
the user's requested workflow. They are not built-in OpenCode guarantees. The helper
is a local state/guard tool; the coordinator invokes subagents, tools and Git. UI and
model-specific execution must be verified in the actual harness, not inferred from
configuration files. No vendor SDK, background daemon or scheduled worker is installed.
