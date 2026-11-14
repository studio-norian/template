# Debugging with Git

Source: [debugging](https://git-scm.com/book/en/v2/Git-Tools-Debugging-with-Git).

## Trace a change

```sh
git blame -L 10,40 -- path/to/file
git blame -w -C -- path/to/file
git show COMMIT -- path/to/file
git log -S"changed text" -p -- path/to/file
```

Blame identifies the commit that last changed a line, not necessarily the original
cause of a defect. `-w` ignores whitespace and `-C` helps trace copied lines; inspect
the commit, surrounding code, and prior versions before drawing conclusions.

## Bisect procedure

1. Define a deterministic pass/fail reproduction and confirm known good and bad
   revisions. Ensure their dependencies and environment can run the same check.
2. Preserve local work; prefer an isolated worktree when switching historical
   revisions would interfere with active edits.
3. Start with `git bisect start BAD GOOD`.
4. Run the check and mark `git bisect good`, `git bisect bad`, or `git bisect skip`
   when that revision cannot be evaluated.
5. Repeat until Git identifies a first bad commit or an ambiguous set.
6. Inspect the candidate diff and reproduce the behavior. Save useful evidence
   from `git bisect log`, then run `git bisect reset` to restore the starting checkout.

For automation, `git bisect run <test-command>` interprets exit 0 as good, 1–127
except 125 as bad, and 125 as untestable/skip; other exits abort. Missing tooling
must not be interpreted as a regression. A large skipped region or non-monotonic
behavior can prevent a unique conclusion. Report ambiguity instead of asserting
a culprit. Do not execute arbitrary historical scripts without inspecting the
commands needed for the reproduction.
