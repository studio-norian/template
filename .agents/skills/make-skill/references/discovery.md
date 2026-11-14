# Discovery

Source: https://opencode.ai/v2/docs/skills#discovery

| Scope | Automatically searched locations |
| --- | --- |
| Global | `~/.config/opencode/skills` |
| Global compatibility | `~/.claude/skills`, `~/.agents/skills` |
| Project | `.opencode/skills` |
| Project compatibility | `.claude/skills`, `.agents/skills` |

Project discovery searches from the current directory up to the project root,
including matching directories at every level. Each source supports both forms:

```text
skills/
├── review.md
└── git-release/
    └── SKILL.md
```

- Flat Markdown definitions must be directly at the source root.
- Files named exactly `SKILL.md` may be nested in grouping directories, such as
  `skills/teams/release/SKILL.md`.
- A directory containing `SKILL.md` is one skill. OpenCode does not search inside
  it for additional skills.
- Hidden entries and `node_modules` within sources are skipped.
- Search stops six directories below the source root.
- The recognized `.agents` source itself is supported despite its leading dot.
