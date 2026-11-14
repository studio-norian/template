# Sources

Source: https://opencode.ai/v2/docs/skills#sources

Add local directories or HTTP catalogs with the V2 `skills` array in any
`opencode.json` or `opencode.jsonc`:

```json
{
  "$schema": "https://opencode.ai/config.json",
  "skills": [
    "./team-skills",
    "~/shared/opencode-skills",
    "/opt/company/skills",
    "https://example.com/skills/"
  ]
}
```

| Value | Resolution |
| --- | --- |
| Relative path | Active OpenCode working directory, not the configuration directory. |
| `~/` path | Current user's home directory. |
| Absolute path | Used as written. |
| HTTP(S) URL | Loaded as an HTTP catalog base URL. |

Every discovered configuration contributes entries; `skills` arrays combine
rather than replace each other. A connected OpenCode Console workspace can also
share skills. Automatically discovered `.agents/skills/` needs no extra config.

Before editing configuration, consult https://opencode.ai/v2/docs/config and
preserve unrelated settings. For catalogs, read `catalogs.md` in this directory.
