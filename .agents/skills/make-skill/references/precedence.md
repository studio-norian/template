# Precedence

Source: https://opencode.ai/v2/docs/skills#precedence

Skills are selected by ID. For duplicate IDs, the source registered later wins.

```text
~/.config/opencode/skills/git-release/SKILL.md  # Lower precedence
.opencode/skills/git-release/SKILL.md          # Loaded
```

Registration order, from lower to higher precedence:

1. Built-in skills.
2. `.claude/skills`: global first, then farthest ancestor toward current directory.
3. `.agents/skills`: global first, then farthest ancestor toward current directory.
4. `~/.config/opencode/skills`.
5. Project `.opencode/skills`: project root toward current directory.
6. Explicit `skills` entries: configuration priority and array order.

Avoid duplicate IDs unless overriding an earlier skill is intentional. A project
`.agents` skill can be overridden by global OpenCode or project `.opencode` sources.
