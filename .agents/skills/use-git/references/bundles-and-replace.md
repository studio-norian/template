# Bundles and Replacement Objects

Sources: [bundling](https://git-scm.com/book/en/v2/Git-Tools-Bundling),
[replace](https://git-scm.com/book/en/v2/Git-Tools-Replace).

## Offline transport

Bundles package selected refs and reachable objects into a file for offline transfer.
They do not include uncommitted work, all host metadata, or independent submodule
repositories. Choose the intended refs rather than assuming a bundle is a complete
backup of every aspect of a project.

```sh
git bundle create project.bundle --all
git bundle verify project.bundle
git bundle list-heads project.bundle
git clone project.bundle recovered-project
```

`--all` includes broad ref scope; use named branches for narrower transfer. Incremental
bundles can be made with `git bundle create changes.bundle base..topic`; the recipient
must already have prerequisite history. Verify the bundle in the receiving repository
before fetching it. `git fetch changes.bundle topic:incoming-topic` imports a branch
without integrating it into the current one. Inspect before any merge or publication.
Bundle paths in these examples are outputs/inputs relative to the working directory;
choose a destination that will not overwrite an existing user file.

## Replacement refs

`git replace OLD NEW` creates a ref making many Git commands interpret OLD as NEW
without changing the original object bytes. `git replace -l` lists substitutions;
`git replace -d OLD` removes one. `git --no-replace-objects log` inspects the original
view. Replacement refs can help graft historical repositories or experiment with
alternate parentage, but can also make history inspection misleading.

They are not normal commits or a permanent repository-wide rewrite, and are not
automatically shared by ordinary branch pushes. Inspect `refs/replace/` and the
current manual before exporting or baking replacements into history. Do not use
replacement refs merely to conceal broken ancestry or errors in a user's history.
