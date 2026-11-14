# Catalogs

Source: https://opencode.ai/v2/docs/skills#catalogs

An HTTP catalog is a base URL serving `index.json`:

```json
{
  "skills": [
    {
      "name": "git-release",
      "version": "3",
      "files": ["git-release.md", "references/release-policy.md"]
    }
  ]
}
```

OpenCode downloads each listed file from `<base-url>/git-release/<file>`.

| Rule | Requirement |
| --- | --- |
| Paths | Safe, relative, and same-origin. |
| Entry file | Include `SKILL.md` or `<name>.md`, such as `git-release.md`. |
| Updates | Increment `version` whenever files change to refresh the cache. |

Each downloaded skill directory becomes a source root named after the entry.
Both `git-release.md` and `SKILL.md` therefore yield ID `git-release` for this
entry.
