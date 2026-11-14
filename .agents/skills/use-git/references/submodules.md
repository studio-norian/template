# Submodules

Source: [submodules](https://git-scm.com/book/en/v2/Git-Tools-Submodules).

## Model and initialization

The superproject records a gitlink (mode 160000) pointing to a submodule commit,
not its files. `.gitmodules` stores versioned path/URL metadata; local configuration
can override URLs. Each submodule has its own index, history, and dirty state.

```sh
git submodule status --recursive
git diff --submodule=log
git submodule update --init --recursive
```

The update command initializes/fetches as needed and checks out the recorded commits,
often with detached HEAD. It is a mutation, not just a status query. Inspect nested
work before updating. `git clone --recurse-submodules URL destination` initializes
submodules during cloning; missing/private URLs can fail independently of the parent.

## Add or update deliberately

For a requested addition, `git submodule add URL path` creates the submodule and
stages metadata/gitlink changes. Check that collaborators can access the chosen URL.

`git submodule update --remote path` follows configured remote branch information
and changes the checkout beyond the parent pin; it differs from reproducing the
superproject's recorded dependencies. Review `git diff --submodule` before staging
the new gitlink. After `.gitmodules` URL changes, `git submodule sync --recursive`
updates corresponding local URL configuration.

## Develop and publish

1. Inspect the submodule's status and create/switch to the intended local branch
   before developing; avoid leaving new commits reachable only from detached HEAD.
2. Make and verify the requested submodule change.
3. With explicit authorization, commit and publish the submodule commit first.
4. Stage the parent gitlink and commit/publish it only as requested.
5. Verify the referenced submodule object is available to downstream clones.

`git push --recurse-submodules=check` checks availability; `on-demand` can push
submodules as well and therefore broadens publication scope. Do not use it without
authorization covering those repositories. Parent commit success does not prove
submodule changes were committed or published.

## Conflicts and removal

Resolve a gitlink conflict by inspecting both referenced histories inside the
submodule, selecting or integrating the intended commit, then staging the parent
path. Do not select a side without understanding which dependency change is lost.

`git submodule deinit path` unregisters the local checkout; it does not by itself
remove the versioned submodule. For a requested removal, use the installed version's
`git rm` workflow, inspect `.gitmodules`, and preserve local work. Avoid manually
deleting `.git/modules/` storage before verifying what it contains.
