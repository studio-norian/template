# Loading

Source: https://opencode.ai/v2/docs/skills#loading

At each model step, OpenCode lists permitted skills with descriptions whose
invocation metadata allows advertisement. The list includes only ID, name, and
description, not the full Markdown body.

The agent invokes the `skill` tool with the exact ID:

```json
{ "id": "git-release" }
```

OpenCode then:

1. Selects the current definition for that ID.
2. Checks the selected agent's `skill` permission.
3. Adds the Markdown body without frontmatter to the conversation.
4. Provides the skill's base directory and a sample of up to ten supporting paths.

Users can request a skill with `@skill-id`. Supporting file contents are not
loaded automatically: the skill must direct the agent to read relevant files.
Directory-based skills provide the supporting file sample; flat Markdown skills
do not receive a neighboring file list. Resolve supporting paths from the skill's
base directory rather than assuming they are relative to the project root.
