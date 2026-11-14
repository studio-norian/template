# Troubleshooting

Source: https://opencode.ai/v2/docs/skills#troubleshooting

For `.opencode/skills/release/SKILL.md`, the ID is `release`, even if frontmatter
sets the display name to `Git Release`.

If a skill is missing or loads the wrong content, follow the source's checks:

1. Confirm the definition is a source-root `*.md` or a nested exact `SKILL.md`.
2. Check the path-derived, case-sensitive ID rather than frontmatter `name`.
3. Add a description if the skill should be advertised.
4. Check invocation metadata and the selected agent's `skill` permissions.
5. Look for a later source defining the same ID.
6. For HTTP catalogs, verify `index.json`, same-origin file paths, and an updated
   `version` after changes.

Additional diagnostic guidance for this workflow:

- Confirm the source is searched from the active working directory. Check custom
  source resolution, especially working-directory-relative paths.
- Check depth limits, hidden entries, and skills nested inside another skill.
- Inspect both invocation flags if present; OpenCode's metadata flag wins.
- Verify catalog entry filenames and resource accessibility.
- Read supporting files explicitly relative to the skill base directory; listing
  their paths does not load their content.
- Inspect the actual loaded definition before claiming an override works.
- Report static review separately from successful runtime loading.
