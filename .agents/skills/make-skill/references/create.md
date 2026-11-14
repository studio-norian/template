# Create

Source: https://opencode.ai/v2/docs/skills#create

Create a skill for reusable task instructions. Put the definition in
`.opencode/skills/<skill-id>/SKILL.md` and describe when to use it in `description`.
This project uses the supported compatibility location `.agents/skills/` instead.

```markdown
---
name: Git Release
description: Prepare release notes, version bumps, and GitHub releases
---

## Workflow

1. Read `references/release-policy.md`.
2. Summarize merged changes since the previous tag.
3. Propose the version bump before changing files.
4. Run `scripts/changelog.ts` only after the user approves the version.
```

The source's release example illustrates a workflow; its approval steps are not
universal requirements for every skill.

Keep related scripts, references, and templates beside `SKILL.md`:

```text
.agents/skills/git-release/
├── SKILL.md
├── scripts/
│   └── changelog.ts
└── references/
    └── release-policy.md
```

Paths in the skill are relative to the directory containing `SKILL.md`. Prefer
directory-based skills: supporting files have a private base directory. OpenCode
advertises relevant skills and loads their instructions on demand rather than
adding every workflow to every prompt.
