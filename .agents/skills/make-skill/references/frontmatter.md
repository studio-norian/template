# Frontmatter

Source: https://opencode.ai/v2/docs/skills#frontmatter

Use YAML frontmatter to name a skill and control advertisement:

```yaml
---
name: Git Release
description: Prepare a repository release
metadata:
  opencode/autoinvoke: false
---
```

| Field | Behavior |
| --- | --- |
| `name` | Display label; defaults to the path-derived ID. |
| `description` | Model-facing summary; skills without one are not advertised. |
| `metadata.opencode/autoinvoke` | `false` omits the skill from the model's available list. |
| `disable-model-invocation` | `true` has the same hiding effect. |

All frontmatter is optional at runtime in V2. This project's authoring convention
requires `name` and `description` for useful, portable skills.

`opencode/autoinvoke: false` only hides advertisement: the skill remains registered
and can be loaded explicitly by ID, subject to permissions. If both invocation
flags are set, `metadata.opencode/autoinvoke` wins. V2 accepts portability fields
such as `license` and `compatibility` but does not interpret them.
