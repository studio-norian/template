# Permissions

Source: https://opencode.ai/v2/docs/skills#permissions

Use action `skill` and the skill ID as `resource`. Rules run in order; the last
matching rule wins.

```json
{
  "$schema": "https://opencode.ai/config.json",
  "permissions": [
    { "action": "skill", "resource": "*", "effect": "allow" },
    { "action": "skill", "resource": "internal-*", "effect": "deny" },
    { "action": "skill", "resource": "experimental-*", "effect": "ask" }
  ]
}
```

| Effect | Behavior |
| --- | --- |
| `allow` | Advertises and loads without approval, subject to invocation metadata. |
| `ask` | Loading requires approval. |
| `deny` | Hides the skill and rejects explicit loading. |

Put the same rules under `agents.<id>.permissions` to scope them to one agent.
These are reference examples, not instructions to change project permissions.
Hiding advertisement through metadata is distinct from denying access.
