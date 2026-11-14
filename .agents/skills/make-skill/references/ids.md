# IDs

Source: https://opencode.ai/v2/docs/skills#ids

The file path determines the ID; frontmatter `name` is only a display label.

| File | ID |
| --- | --- |
| `<source>/git-release.md` | `git-release` |
| `<source>/git-release/SKILL.md` | `git-release` |
| `<source>/teams/release/SKILL.md` | `release` |

IDs are exact and case-sensitive. For portable skills, use a unique lowercase
kebab-case ID of 1–64 characters, aligned with the directory name:

```text
^[a-z0-9]+(-[a-z0-9]+)*$
```

V2 does not enforce this pattern, the recommended length, a match between `name`
and the directory, or a maximum description length. Do not describe these
recommendations as runtime parser restrictions. This project also aligns `name`
with the ID to reduce ambiguity across tools.
