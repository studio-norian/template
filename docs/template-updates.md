# Template Updates

For routine updates run `npm run template:update` in the product. Review `npm run template:diff` with the same selectors. Resolve flagged files before proceeding. Use the reviewed plan ID when applying. If the source or local revision changes, preview again.

Prefer immutable `vX.Y.Z-template` tags and a clean product branch. Check `npm run template:status` first. Use Git and Node with the toolchain described in the [commands guide](../.agents/commands.md). The updater never commits or pushes.

## Update a derived project

Start with `git status --short`. Decide which existing changes belong to the product before syncing. Keep unrelated work in its original checkout. A clean checkout at HEAD excludes uncommitted edits. If those edits also belong in the delivery, validate and commit them separately with authorization before planning. Never auto-stash or force a branch update.

Choose a trusted release with `npm run template:sync -- --list`. Replace TAG and HASH below with the selected tag and the plan identifier. Provide `--from TAG` for a verified product without a recorded baseline. Use the same source, selection and release in each command.

```sh
npm run template:plan -- --to TAG
npm run template:diff -- --to TAG
npm run template:apply -- --to TAG --plan-id HASH
git diff --cached
```

Use `npm run --silent template:plan -- --to TAG --json` for automation. A review or error exits with status 1. The plan records paths, Git blob IDs, groups and decisions. The identifier binds the release commits, product HEAD, ownership overrides and plan. Use `--signed` on every invocation to require verified signed tags. Set up Git's trust configuration first. An unpinned preview reports when the latest published release predates the initial baseline. Explicit downgrades remain invalid. The updater rejects changed cached tags, changed baseline pins and non-descendant upgrades. Fetches use source-specific Git refs. Use `--no-fetch` with local tags. Keep credentials in Git's credential manager.

Inspect code, scripts, workflows, hooks, dependencies, permissions and release notes before applying. Preview computes Git trees with the local generator and creates a disposable clone. Applying runs trusted release code with your account's permissions. The clone isolates Git changes only. It shares access to the host and environment. Ignored product files such as .env and local dependencies are absent. Installation skips npm lifecycle scripts. Native targets also run cargo check. The full check:all gate runs Chromium for existing product E2E suites. Validation failures keep the original worktree, index and baseline intact.

Review and commit the entire staged change together, including generated lockfiles, `.template-sync.json` and the report under `.template/history/`. Refresh dependencies in the product with `npm ci` after an upgrade. Use `npm run template:history` to inspect reports. Reports include paths, hashes and source metadata. Avoid private source paths when publishing.

## Updating between releases

When the desired change is newer than the latest tag, use a reviewed full commit ID from the configured template source as TAG in all three commands above. Keep the plan ID separate from the commit ID. Apply requires `--plan-id` for an untagged target. Branch names, short hashes and non-descendants fail. Without `--to`, selection still uses the latest tag. A stale tag cannot move a newer pinned product backwards.

Use the external updater procedure below if the installed version accepts only tags. Online mode fetches the exact object from the source. With `--no-fetch`, verify the provenance of local objects yourself. A commit ID identifies content without authenticating the publisher. Adoption and `--signed` require tags. Keep using verified tags throughout if signed updates are required.

## Profile-aware updates

When updating from v0.2, use the corrected external updater from a release after v1.0.0-template. Check that the workspace page imports the product Home and the layout imports the product shell. The starter tour is absent from products. Preserve custom routes during review.

Reconstruction uses the installed generator, release distribution and current identity, language, targets and enabled modules. Keep generator versions compatible. Brand, providers and Rust extensions belong in `config/brand.json`, `public/brand/`, `styles/brand.ts`, `styles/brand.css`, `providers/product-providers.tsx` and `src-tauri/src/product.rs`. A legacy migration seeds missing extensions once. It derives the initial identity from npm and Tauri and detects existing SQL grants. The preview shows the inferred profile. Legacy projects with the original Items page and component, or the Example audit, use Example. Other legacy products use Clean. A literal English or Spanish default in lib/i18n/index.ts is recognized. Check these choices, the storage prefix, native identifier and capabilities before applying. Newly introduced product routes require a manual view registry during bootstrap. Use the proposed config/views.json as a reference, retain product routes, match each critical test and regenerate navigation and locale imports with `npm run i18n:generate` in the candidate. Check for overlapping translation namespaces and obsolete demo keys. Existing business data stays outside template migrations.

## Norian migration

Migration 005 seeds config/design.json, adds shared tokens and upgrades matching original layouts. Existing identity, custom layouts and local components remain product-owned. Reconcile preserved JSX with the CSS Modules policy before upgrading when the new validators flag existing code. Keep generated Storybook files outside distribution. The previous release notes below describe historical conventions.

## Ownership

[The manifest](../template-sync.json) supports the original path lists and schema 2. Paths are repository relative, with directory descendants included. Commit local policy in `.template/overrides.json` before planning.

```json
{
  "protect": ["styles/theme.ts"],
  "manual": [".github/workflows"],
  "disabledModules": ["firebase"]
}
```

| Policy            | Behavior                                                                                                                                                                 |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| protect and local | Keep product files. Explicit protection also applies during bootstrap.                                                                                                   |
| manual            | Require a decision in the isolated candidate.                                                                                                                            |
| sync              | Use Git three-way patches. Review name collisions. Keep local deletions.                                                                                                 |
| managed           | Require review when product and release both edit the file.                                                                                                              |
| structured        | Compare JSON keys and simple Cargo settings. Keep package identity and local additions. Review divergent values, exact dependency downgrades and new native permissions. |
| regenerate        | Use package managers to update applicable locks.                                                                                                                         |
| seed and retired  | Initialize absent extension points once. Delete removed shared files only when unchanged. Preserve customized retired paths.                                             |

Product features, routes, translations, native identity, icons, signing, E2E journeys and product documentation stay local outside explicit migrations. Use `app-` for product skills and `ADR-APP-NNNN` for product decisions. Give each index entry a distinct first column. Divergent entries require review.

### Reviewing partial merges

A divergent npm script or index entry can leave a partial merge in the candidate. Review `retained` in the plan and status. It lists the product choices kept provisionally, including deleted commands. For example, removing an optional notification script locally still allows unrelated dependency updates to appear in the candidate. Check the remaining module imports and run the product's own integration tests. A missing script alone does not remove the module.

Compare the staged proposal with the product using `git diff --cached` in the candidate and compare each disputed value with the incoming file. Check new commands and lifecycle hooks before installing dependencies. Conflicting dependency versions, duplicate keys in an index table and native permissions still require manual resolution. Keep product-specific prose and check that new skills and commands are indexed.

## Partial updates

Use `--only design,i18n` or `--exclude ci`. Other groups include core, tooling, agents, quality, testing, native, sqlite and firebase. Tooling and quality travel together and are required by agents, testing and CI. Native and SQLite are coupled for active native updates. Package metadata belongs to core. Include core if new dependencies or commands are required. A partial update still runs the complete product gate. The global pin catches up when all groups converge. The next full plan starts each group from its own pin.

Use disabledModules for inactive firebase, sqlite or native groups. Change active capabilities with project tooling first. Initial migrations require a full update.

### Upgrading from v0.1.0-template

Older versions may lack the current updater. Keep a separate, trusted checkout of the new template with dependencies installed. From the clean product root invoke `node /absolute/path/to/template/scripts/template-sync.mjs plan --template URL --from v0.1.0-template --to TAG`. Inspect the plan and use the same external command with apply and the plan ID. Use the external CLI through recovery if needed. The same procedure works from v0.2.0-template. Review custom legacy components, locale keys, active modules and product identity.

### First sync of a copied project

For a project already aligned to a known release use `npm run template:adopt -- --to TAG` once. This validates the product and records the declared origin. It cannot infer provenance or prove byte equality. A modified starter with a null version needs a verified source before using --from or adoption. Existing pins cannot be replaced with adoption.

### After a conflict

The status field `review` describes the original plan. The live `changes` field separates unresolved Git conflicts (`unresolved`), additional staged product paths eligible for individual review (`adaptable`) and out-of-scope staged paths (`unexpected`). Check untracked and unstaged changes with Git. Eligibility never grants approval. Remove unintended candidate edits before continuing.

1. Run `npm run template:status` to see the candidate path and pending review list. Locate the temporary candidate via the link under `$(git rev-parse --absolute-git-dir)/template-update/candidate`. Compare the sibling base and incoming directories for review entries. Missing sides can represent deletions. Review the printed paths and any Git conflicts with `git status` in the candidate.
2. Resolve and stage each affected path inside the candidate. Keep the candidate HEAD fixed. An unchanged manual entry retains the product version. Run `npm run template:continue -- --accept-reviewed` from the product to accept all reviewed entries and revalidate. For a failed environmental check retry with `npm run template:continue`. Unexpected staged paths block publication.
3. If a new contract requires edits in local code, stage and inspect the exact files in the candidate. From the original checkout run, for example, `npm run template:continue -- --accept-reviewed --adapt features/orders/public.ts --adapt features/orders/list.module.css`. Repeat the flags on retries. Each additional file must belong to a local path in the original manifest or an active migration. Protected paths, shared files, metadata, executable files and symlinks cannot be added this way. Accepted files are recorded in history and restored by rollback. For other changes, preserve the work separately, use `npm run template:abort`, commit the prerequisites with authorization and replan.
4. After committing a successful update, use `npm run template:rollback` on a clean branch to verify and stage its inverse. Changes to affected files block automatic rollback. Review the staged result. Git retains the audit trail of reverted reports. External services and user data need their own recovery procedures.

When a patch changes the root .gitignore, review `newlyVisible` in the JSON preview. It lists local paths the isolated candidate may expose. Local Git exclusions can differ. Keep private files out of commits and check `git status --short` again before staging anything else. The updater omits these local paths from tracked reports.

## Release a template version

Review ownership, the staged inventory with `npm run project:inventory -- --index`, compatibility metadata and migration IDs. Use a major change for breaking contracts, minor for additive features and patch for compatible fixes. Record required runtimes and generator, breaking changes and any data migration in `.template/compatibility.json`. Unsupported migrations stop planning. Publish migration guidance for new, removed and reclassified paths, dependency changes and permissions.

Run `npm run check:all` and `npm run test:starter` with TEMPLATE_TEST_REPO pointing to a trusted local clone containing the historical tags. Review both generated profiles and the legacy upgrade. The six-target package workflow remains manual. A tag records normal validation. It does not certify signed builds or device delivery.

The original repository publishes one immutable annotated tag for each successful push to main. The release job waits for validation and the previous push, checks the inventory and evaluates all commits since the latest template tag. The highest impact wins.

| Change in the push                                                | Example from v0.4.0-template |
| ----------------------------------------------------------------- | ---------------------------- |
| Breaking subject such as `feat!:` or a `BREAKING CHANGE:` trailer | v1.0.0-template              |
| `feat:` or `perf:`                                                | v0.5.0-template              |
| Compatible fixes, maintenance, docs and other changes             | v0.4.1-template              |

The job publishes the validated SHA without another commit. Re-running a tagged push keeps the existing tag. Failed validation publishes nothing. The next successful push includes any unreleased commits. Generated products omit the publishing job and retain their own app versions. Automatic tags are unsigned. Use separately verified signed tags where required.

## Upgrade to v0.4.0-template

Older updaters reject unknown migrations. Use a trusted template checkout at v0.4.0-template with dependencies installed for this first full update. Check `.template-sync.json` and `.template/overrides.json` in the product. Migration 006 requires all groups. If a group is disabled, review the product's configuration before proceeding.

From the clean **product** directory, set the updater path, preview the changes and inspect the diff. Replace `HASH` with the plan ID only after review.

```sh
updater=/absolute/path/to/template/scripts/template-sync.mjs
node "$updater" plan --to v0.4.0-template
node "$updater" diff --to v0.4.0-template
node "$updater" apply --to v0.4.0-template --plan-id HASH
git diff --cached
```

If the original release was never recorded, supply the verified `--from` tag and `--template` URL throughout. See the legacy procedure above. Review conflicts in the candidate with the same external updater. A successful apply stages the changes in the product. Review the staged files, including the updated baseline and lockfiles. After committing the upgrade, run `npm ci` in the product and use its own updater for future releases.

Migration 006 adds optional notifications. It merges the Settings integration, English and Spanish translations, capabilities and Android Gradle and manifest changes. Push stays off by default. The updater retains the app identity, brand, custom routes and local edits. Protected paths stay local. Conflicting changes require review. If your product replaced Settings or added languages, review the integration and translate the new keys. Web-only validation keeps native sources and can refresh an unchanged template Cargo lock without Rust. Native profiles regenerate locks with Cargo. No data migration or credentials are required.

To opt in afterward, follow the [notifications guide](notifications.md).

## Release notes: v0.2.0-template

- **Added sync paths:** `docs/ui-patterns.md`, `docs/content-and-ux.md`,
  `docs/design-style.md`, `styles/theme.ts`, `styles/style-profiles.ts`,
  `app/global-error.tsx`, `app/global-error.style.ts` and the previously
  unpublished sync manifests/tooling (`template-sync.json`,
  `scripts/template-sync.mjs`).
- **Reclassified ownership:** `app/` and `styles/` remain project-owned by
  default; only the shared UI foundation files listed above move with the
  template. The local path examples were narrowed to avoid overlap.
- **Dependencies/lockfile:** `@axe-core/playwright` is added as a dev dependency
  for `ui:audit` and critical E2E accessibility checks. `package-lock.json` is
  regenerated locally, not patched.
- **New commands:** `npm run ui:audit` (48-capture axe/overflow/screenshot
  report in ignored `.ui-audit/`) and `npm run score:design-review` (design
  review calibration scorer). `npm run template:sync` becomes available after
  the sync applies `package.json`.
- **Migration requirement:** the synced `eslint.config.mjs` and
  `scripts/eslint/design-system.mjs` enforce no inline styles and require custom
  component styles in imported `*.style` modules (plus token/copy/icon/motion
  guards). Existing project UI files with inline styles, raw colors/spacing,
  fixed literal dimensions or hardcoded copy may report lint errors after sync;
  move their style values into `*.style.ts` modules and use Mantine tokens/copy
  keys. `app/global-error.tsx` is synced with its `.style.ts` companion so the
  root fallback stays compliant.
- **Known conflicts:** projects that customized `styles/theme.ts`,
  `app/global-error.tsx`, `package.json`, `AGENTS.md` or `README.md` should
  review the 3-way merge; style profiles can be selected with
  `activeDesignStyle` in `styles/style-profiles.ts`.

## Diagnose a candidate

Run `npm run template:doctor -- --to TAG` on a clean product checkout. It uses the same planner and may fetch Git objects. It stops for pending work or local edits. High risk covers breaking releases, review decisions, conflicts and newly visible files. Medium risk includes migrations and changes to selected tooling, dependencies and permission paths. Always review the complete diff. Risk labels do not authorize an apply.

Use `npm run template:imports -- --file 'app/(workspace)/page.tsx'` to preview replacement of a private feature import. Only named imports with matching direct re-exports in the target feature's public.ts qualify. Default imports, ambiguous exports and same-feature references are skipped. Review runtime effects of barrel imports. With a pending candidate, add `--write` to modify that candidate alone. Check the diff and stage the exact file there. Use the existing continuation procedure with `--accept-reviewed --adapt PATH` for extra product adaptations. Abort the candidate to discard the edits.

## Run a trusted external updater

From a trusted starter revision, run `npm run template:pack`. Record the revision and checksum of the private tarball under `.ui-audit/cli`. Install that exact artifact into a separate tools directory with `npm install --ignore-scripts --prefix TOOLS /absolute/path/to/package.tgz`. From the product root, invoke `TOOLS/node_modules/.bin/norian-template status` with an absolute tools path. The same executable accepts `doctor`, `imports` and the regular sync subcommands. Use the same artifact throughout one update. The command does not publish to a registry or replace the product's own scripts merely by being installed.

## Independent versions

The product's stable SemVer triple lives in config/app.json. Use
`npm run project:version -- --bump patch --dry-run` or an exact --set value and
review the synchronized native and package manifests. See the [SemVer workflow](../.agents/skills/use-semver/SKILL.md).
`npm run project:info` shows productVersion and templateVersion separately.
A checkout from an untagged revision may record a commit. An unverified baseline is null.
Fetch the exact published tag before generating from a source checkout.

The upstream repository alone publishes vX.Y.Z-template. A derived repository
records the imported reference in .template-sync.json. Keep this file and the
matching .template/history record in the same update or rollback commit. The
tracked-file check rejects direct replacements. Git hooks guard against mistakes,
not an owner rewriting their own repository. Only upstream tags establish releases.
Partial updates retain their per-group pins until all groups agree.
