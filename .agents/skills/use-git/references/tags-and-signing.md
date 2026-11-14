# Tags, Releases, and Signing

Sources: [tagging](https://git-scm.com/book/en/v2/Git-Basics-Tagging),
[signing](https://git-scm.com/book/en/v2/Git-Tools-Signing-Your-Work).

## Tag types

Lightweight tags are refs to objects. Annotated tags are objects with tagger, date,
message, target, and optionally a signature; prefer the project's existing release
convention. A tag is not itself a hosting-platform release or a binary artifact.

```sh
git tag --list 'v*'
git show v1.0.0
git rev-parse 'v1.0.0^{commit}'
```

When creating a requested tag, verify the exact target commit first:

```sh
git tag -a v1.0.0 TARGET_COMMIT -m "Release v1.0.0"
git show v1.0.0
```

Tag creation is local. Publishing requires the push instruction and explicit scope:
`git push origin refs/tags/v1.0.0`. `--tags` publishes all tags; `--follow-tags`
publishes eligible annotated tags reachable from pushed commits. Do not publish
unrelated tags. Deleting locally (`tag -d`) and remotely (`push --delete origin
refs/tags/v1.0.0`) are distinct operations. Do not retarget a public release tag silently.

Checking out a tag normally detaches HEAD; create a branch if development should
continue from it. See [branches](branches.md).

## Sign and verify

The book demonstrates GPG-based signatures. Use the user's existing signing identity
and repository settings; do not generate keys or disable signing as a side effect.

```sh
git config --show-origin user.signingkey
git tag -v v1.0.0
git verify-commit COMMIT
git log --show-signature -n 5
```

With an authorized operation and configured signer, `git commit -S` signs a commit;
`git tag -s name -m "message"` signs an annotated tag. Lowercase `commit -s` adds a
Signed-off-by trailer; it is not a cryptographic signature. Respect the project's
meaning for sign-offs rather than adding them automatically.

A valid signature verifies signed bytes against a key; identity trust depends on
the verified fingerprint and trust policy. Missing public keys, unavailable signing
agents, expired keys, or unknown trust are distinct failures. Report which failed.
Rebase/amend creates new commits and does not preserve their original signatures.
Modern Git supports other signing formats; consult current `git-config` and
`gitformat-signature` manuals before changing formats.
