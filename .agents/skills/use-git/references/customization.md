# Configuration, Attributes, Hooks, and Credentials

Sources: [configuration](https://git-scm.com/book/en/v2/Customizing-Git-Git-Configuration),
[attributes](https://git-scm.com/book/en/v2/Customizing-Git-Git-Attributes),
[hooks](https://git-scm.com/book/en/v2/Customizing-Git-Git-Hooks),
[policy example](https://git-scm.com/book/en/v2/Customizing-Git-An-Example-Git-Enforced-Policy),
[aliases](https://git-scm.com/book/en/v2/Git-Basics-Git-Aliases),
[credential storage](https://git-scm.com/book/en/v2/Git-Tools-Credential-Storage).

## Configuration and aliases

Inspect values and origin before setting them. Choose local/global/system scope
deliberately. Common areas include editor/pager, commit templates, excludes,
colors, diff/merge tools, pull/push behavior, whitespace, and line endings.
Do not change user-wide settings to repair one repository.

`git config --local alias.st status` creates a local shorthand. Aliases beginning
with `!` execute shell commands; inspect unfamiliar aliases before using them.
Use explicit built-in commands in automation rather than assuming personal aliases.

## Attributes

`.gitattributes` stores versioned per-path behavior; `.git/info/attributes` is local.
Attributes can control text normalization, binary handling, custom diff/merge
drivers, clean/smudge filters, and archive output.

```gitattributes
*.sh text eol=lf
*.png binary
private-notes/ export-ignore
```

This is an example, not a policy to add automatically. `text`/`eol` interact with
configuration such as `core.autocrlf`; a normalization change can modify many files.
Inspect the diff and coordinate renormalization rather than mixing it into unrelated work.

`git check-attr -a -- path/to/file` shows effective attributes. Custom `diff=driver`
can use text conversion; output may omit binary formatting changes. Clean/smudge
filters transform content between worktree and stored blobs, so they must be
available and reliable for collaborators. `export-ignore` omits archive paths;
`export-subst` expands supported placeholders in archives. Custom merge drivers
must be configured separately; a driver that always keeps ours can discard real changes.

## Hooks and policy

Hooks are executable programs named for events, normally under the repository's
hooks directory or configured `core.hooksPath`. Sample hooks are inactive until
installed with the correct name/permissions. Ordinary cloning does not copy local
client hooks as an enforced policy mechanism.

| Area | Hooks and purpose |
| --- | --- |
| Commit | `pre-commit` validates content; `prepare-commit-msg` prepares a message; `commit-msg` validates it; `post-commit` reacts afterward. |
| Email patch | `applypatch-msg`, `pre-applypatch`, `post-applypatch` participate in `am`. |
| Local workflow | `pre-rebase`, `post-checkout`, `post-merge`, `pre-push` can validate or react. |
| Server receive | `pre-receive` sees all proposed refs; `update` runs per ref; `post-receive` reacts after acceptance. |

Server-side checks can enforce what client hooks cannot reliably enforce. The
book's policy example validates message format and path-level access; actual
authentication and authorization must come from trusted server context, not just
user-controlled author metadata. Review scripts and exit behavior before installing.
Do not bypass a failing hook with `--no-verify` unless the user specifically directs
that bypass and understands the skipped check.

## Credentials

SSH uses key/agent authentication. HTTPS can use helpers: in-memory `cache`, plaintext
`store`, or OS-backed secure helpers such as macOS Keychain/Git Credential Manager.
`store` is not encrypted; choose the existing secure helper when appropriate rather
than silently switching storage. Helpers may be chained and scoped by URL.

Inspect helper configuration without asking it to print stored secrets. The
`git credential` interface exchanges key-value fields via stdin/stdout; `fill`
can return a password/token, so do not use it as ordinary diagnostic output.
Authentication failures can involve expiration, wrong account, path scoping, or
host permissions; distinguish them before deleting credentials or changing helpers.
