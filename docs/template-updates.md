# Template Updates

This repository is a versioned application template. Derived projects keep their
product code, native identity and configuration while receiving selected tooling,
agent guidance and shared UI infrastructure from template releases.

The source of truth for what moves is [`template-sync.json`](../template-sync.json).
The `sync` paths are applied with a 3-way merge; `regenerate` paths are lockfiles
that must be refreshed locally; `local` paths are examples of project-owned files
that are never overwritten. Anything not listed in `sync` is project-owned.

## Versioning

- Releases are immutable tags named `vX.Y.Z-template`.
- `main` is development. Derived projects sync from tags, not from `main`.
- New projects should start from a release tag and record it as their baseline.
- Do not move or reuse a published template tag.

## Ownership

| Area            | Examples                                                                                                                           | Treatment                                                          |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| Shared tooling  | `scripts/`, `.githooks/`, `.github/workflows/`, configs, `testing/` helpers, `template-sync.json`                                  | Applied by `template:sync`                                         |
| Shared guidance | `.agents/rules/`, `.agents/skills/`, `.agents/adr/`, `AGENTS.md`, this page                                                        | Applied by `template:sync`                                         |
| Merge-sensitive | `package.json`, `src-tauri/Cargo.toml`, providers, capabilities, README                                                            | Applied with a 3-way merge; review conflicts and project additions |
| Project-owned   | `app/`, `features/`, `components/`, `stores/`, `styles/`, product docs, Firebase rules, native identity, icons, signing, lockfiles | Never overwritten                                                  |

`.agents/state/` is project-specific, except `template.md`, which documents this
sync mechanism and travels with the tooling. Template updates may change the rules
or skills that describe a system, but they do not replace a project's current state.

## Release a template version

1. Update `template-sync.json` when shared paths are added, removed or reclassified.
2. Update `.agents/state/template.md` with the new release tag and any tooling changes.
3. Run `npm run check:all`.
4. Create an annotated tag and push it:

   ```sh
   git tag -a v0.2.0-template -m "Template v0.2.0"
   git push origin v0.2.0-template
   ```

5. Publish release notes that call out:
   - added, removed or reclassified sync paths;
   - dependency and lockfile changes;
   - native, Firebase or configuration changes that need manual review;
   - migration steps and known conflicts.

The tag must point at the exact validated tree. Never rewrite a published tag.

## Update a derived project

Prerequisites: a clean worktree, Git access to the template repository, Node.js
and the Rust toolchain for the project checks.

1. Create a review branch:

   ```sh
   git switch -c chore/sync-template-v0.2.0
   ```

2. Preview the scoped changes. If `.template-sync.json` exists, `--from` is
   optional; `--to` defaults to the latest `vX.Y.Z-template` tag:

   ```sh
   npm run template:sync -- --from v0.1.0-template --to v0.2.0-template
   ```

3. Apply them:

   ```sh
   npm run template:sync -- --from v0.1.0-template --to v0.2.0-template --apply
   ```

   The command fetches template tags into `refs/template-sync/tags/`, applies only
   the manifest's `sync` paths with `git apply --3way`, writes the new baseline to
   `.template-sync.json`, and stages the result. It never commits or pushes.

4. Resolve conflicts and review merge-sensitive files, especially `package.json`,
   `AGENTS.md`, `README.md`, providers, capabilities and `src-tauri/Cargo.toml`.

5. Refresh lockfiles and run the project gate:

   ```sh
   npm install
   cargo check --manifest-path src-tauri/Cargo.toml
   npm run check:all
   ```

6. Commit the sync and open a pull request. Do not merge it until the full gate
   passes.

### First sync of a copied project

Projects created with GitHub's "Use this template" do not share Git history with
this repository. That is supported: the script does not merge histories, it applies
a scoped 3-way patch. Fetching template tags supplies the base blobs.

Use the tag the project was copied from as `--from`. If it was copied from `main`
between releases, use the nearest release tag and review the preview carefully.
If no state file exists, record the baseline explicitly:

```sh
npm run template:sync -- --set-baseline v0.1.0-template
```

### After a conflict

A failed apply leaves the conflicted index in place and does **not** advance the
baseline. Resolve the files, stage them and run the checks. Then record the
resolved target as the new baseline:

```sh
git add <resolved-paths>
npm run check:all
npm run template:sync -- --set-baseline v0.2.0-template
```

If the sync should be abandoned instead, reset the branch before committing:

```sh
git reset --hard HEAD
```

This discards all uncommitted work in the checkout; confirm the branch and back up
anything you need first.

## Command behavior

The [command inventory](../.agents/commands.md#template-updates) owns flags,
prerequisites and side effects. The sequences above show the minimal workflow: preview,
apply, refresh lockfiles, resolve conflicts and record the resulting baseline.
`--no-fetch` uses refs already present locally. `--state <path>` changes the baseline
file. `--template <url>` or `TEMPLATE_REPO_URL` overrides the repository URL for forks
and mirrors.

## Limits

- The command does not auto-merge, commit, push or resolve conflicts.
- It does not update native identity, icons, signing, Firebase configuration or
  product code.
- Lockfiles are regenerated, not patched. `cargo check` may update
  `src-tauri/Cargo.lock` after `Cargo.toml` changes.
- The target release's `template-sync.json` controls which paths are applied; the
  command validates it and includes it in the patch.
- A breaking manifest schema or sync-script change may need a manual bootstrap;
  release notes must call it out.
- Template tags and the template remote must be reachable; SSH credentials or a
  local path are required.
- The command can run in CI to preview a sync or open a pull request after review;
  CI must not auto-merge.
