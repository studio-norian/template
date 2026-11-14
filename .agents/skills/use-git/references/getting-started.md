# Getting Started

Source: [Pro Git, chapter 1](https://git-scm.com/book/en/v2/Getting-Started-About-Version-Control).

## Model

- Version control records changes so earlier states can be inspected and restored.
  Local systems store history on one machine; centralized systems use a central
  server; distributed systems give clones their own object database and history.
- Git originated in Linux kernel development in 2005 after the BitKeeper relationship
  ended. Its design emphasizes speed, branching, distributed work, and integrity.
- Git records snapshots, reusing unchanged content; it does not simply store a list
  of file edits. Most inspection and local operations work without a network.
- Objects are content-addressed. Changing a commit's tree, parents, message, or
  metadata produces a different identity. Branches are movable references to commits.
- Distinguish working tree (editable files), index (proposed next snapshot), and
  committed objects. Modified, staged, and committed are different states.
- A clone is not necessarily a full backup: shallow/partial clones, untracked work,
  hooks, local configuration, external submodules, and host metadata require care.

## Install and inspect

Run `git --version`. If missing, use the operating system's supported installer:
Linux package manager, macOS developer tools/package manager, or Git for Windows.
Do not install or change global setup merely to inspect an existing repository.

```sh
git config --list --show-origin
git config --show-origin user.name
git config --show-origin user.email
git help config
git config -h
```

Configuration can contain credentials in URLs or helper settings. Inspect only
necessary keys when possible, and redact sensitive output before reporting it.

## Scope and identity

System settings apply machine-wide; global settings apply to the user; repository
local settings override them. Command-scoped `git -c key=value ...` is temporary.
Use `--show-origin` to identify the source of an unexpected value. Modern Git also
supports additional scopes; confirm with the installed manual before using them.

When configuration is requested, use the user's supplied identity and intended scope:

```sh
git config --local user.name "Provided Name"
git config --local user.email "provided@example.com"
```

Never infer authorship from the agent identity. `core.editor` selects an editor;
`init.defaultBranch` affects future repositories, not existing branch names. Read
the actual branch rather than assuming `main` or the book's `master` examples.

Use `git help <command>`, `git <command> -h`, and https://git-scm.com/docs for details.
The book contains historical UI and platform examples: verify current installation
instructions rather than replaying outdated package or editor paths.
