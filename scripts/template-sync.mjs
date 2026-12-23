#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { newlyVisible, repository } from "./template/git.mjs";
import { readJSON } from "./template/state.mjs";
import { overrides, validatePolicies, safe } from "./template/ownership.mjs";
import { releases } from "./template/releases.mjs";
import { groups, select } from "./template/groups.mjs";
import { compatibility, render } from "./template/profiles.mjs";
import {
  inspect,
  legacyProfile,
  notifications,
} from "./template/migrations.mjs";
import { planId, planRange } from "./template/planner.mjs";
import { workspace, simulate, put } from "./template/transaction.mjs";
import {
  blocked,
  candidateChanges,
  finish,
  rollback,
} from "./template/history.mjs";
import { assertResolved, verifyProject } from "./template/validation.mjs";

const manifest = "template-sync.json";
const help = `template:sync [plan|diff|apply|status|history|continue|abort|rollback|adopt]
--from TAG --to TAG|FULL_COMMIT --template URL --no-fetch --signed --list
--only GROUPS --exclude GROUPS --json --plan-id HASH --apply --check
--accept-reviewed [--adapt PATH ...] (continue only) --set-baseline TAG --state FILE
Groups: ${groups.join(", ")}. Read docs/template-updates.md before applying trusted releases.`;
export function parseArgs(argv) {
  const o = {};
  const args = [...argv];
  if (
    [
      "plan",
      "diff",
      "apply",
      "status",
      "history",
      "continue",
      "abort",
      "rollback",
      "adopt",
    ].includes(args[0])
  )
    o[args.shift()] = true;
  while (args.length) {
    const arg = args.shift(),
      [key, ...rest] = arg.split("=");
    const name = key.slice(2).replace(/-(\w)/g, (_, l) => l.toUpperCase());
    if (arg === "-h") o.help = true;
    else if (
      key.startsWith("--") &&
      [
        "from",
        "to",
        "template",
        "setBaseline",
        "state",
        "only",
        "exclude",
        "planId",
        "adapt",
      ].includes(name)
    ) {
      const value = rest.length ? rest.join("=") : args.shift();
      if (!value || value.startsWith("-"))
        throw Error(key + " requires a value");
      if (name === "adapt") (o.adapt ??= []).push(value);
      else o[name] = value;
    } else if (
      !rest.length &&
      key.startsWith("--") &&
      [
        "help",
        "apply",
        "check",
        "noFetch",
        "list",
        "signed",
        "json",
        "acceptReviewed",
        "diff",
        "status",
        "history",
      ].includes(name)
    )
      o[name] = true;
    else throw Error("unknown option " + arg);
  }
  if (o.adopt && !o.to) throw Error("adopt requires --to");
  if (o.adopt) o.setBaseline = o.to;
  if (
    [
      o.plan || o.check || o.diff,
      o.apply,
      o.setBaseline,
      o.continue,
      o.abort,
      o.rollback,
      o.history,
      o.status,
      o.list,
    ].filter(Boolean).length > 1 ||
    (o.adapt && !o.acceptReviewed) ||
    (o.acceptReviewed && !o.continue) ||
    (o.json && (o.apply || o.continue || o.rollback || o.setBaseline))
  )
    throw Error("Conflicting options");
  return o;
}
export function validateManifest(m) {
  return !m || typeof m !== "object"
    ? ["Missing manifest"]
    : validatePolicies(m);
}
function validated(m) {
  const errors = validateManifest(m);
  if (errors.length) throw Error(manifest + ": " + errors.join(", "));
  return m;
}
export function loadManifest(root) {
  return validated(readJSON(root, manifest));
}
function at(git, ref) {
  return git.invoke(["cat-file", "-e", ref + ":" + manifest], undefined, true)
    .status
    ? null
    : validated(JSON.parse(git.text(ref, manifest)));
}
function execute(root, o, log, check) {
  if (o.help) return log(help);
  const git = repository(root),
    tx = workspace(root);
  const file = o.state ?? ".template-sync.json";
  if (!safe(file) || !file.endsWith(".json") || file === manifest)
    throw Error("Invalid state path");
  const prior = readJSON(root, file, {});
  if (
    fs.existsSync(path.join(root, file)) &&
    (!prior || typeof prior.template !== "string" || !("version" in prior))
  )
    throw Error("Invalid baseline metadata");
  const show = (data) => log(JSON.stringify(data, null, 2));
  if (o.status) {
    const pending = tx.pending();
    const candidate = pending && tx.sandbox && tx.owned() ? tx.sandbox : null;
    return show({
      state: prior,
      pending: pending?.id ?? null,
      candidate,
      changes: candidate
        ? candidateChanges(root, repository(candidate), pending)
        : null,
      review:
        pending?.rows
          .filter(blocked)
          .map(({ file, kind, action, reason, retained }) => ({
            file,
            kind,
            action,
            reason,
            retained,
          })) ?? [],
      dirty: !!git("status", "--porcelain"),
    });
  }
  if (o.history)
    return show(
      git("ls-files", "-z", "--", ".template/history")
        .split("\0")
        .filter((f) => /^\.template\/history\/[a-f0-9]{64}\.json$/.test(f))
        .map((f) => readJSON(root, f)),
    );
  if (o.abort) {
    if (!tx.owned()) throw Error("No pending update");
    tx.clear();
    return log("Candidate discarded");
  }
  assertResolved(git);
  git.clean();
  if (o.continue) {
    const p = tx.pending();
    if (!p) throw Error("No pending update");
    if (git("rev-parse", "HEAD") !== p.head)
      throw Error("Product changed during update");
    finish(root, tx, p, o.acceptReviewed, check, o.adapt);
    return log("Validated and staged");
  }
  if (tx.pending()) throw Error("Pending update. Continue or abort first");
  if (o.rollback) {
    rollback(root, tx, prior, file, check);
    return log("Rollback validated and staged");
  }
  const current = readJSON(root, manifest, null);
  if (current) validated(current);
  const source =
    o.template ??
    process.env.TEMPLATE_REPO_URL ??
    prior.template ??
    current?.template ??
    (o.noFetch && o.to && /^v\d+\.\d+\.\d+-template$/.test(o.to)
      ? at(git, "refs/tags/" + o.to)?.template
      : null);
  const { tags, resolve } = releases(git, source, o);
  if (o.list) return log(tags.join("\n"));
  const release = o.setBaseline ?? o.to ?? tags.at(-1);
  if (!tags.includes(release)) {
    if (
      !o.to ||
      o.setBaseline ||
      o.signed ||
      !/^(?:[0-9a-f]{40}|[0-9a-f]{64})$/.test(release)
    )
      throw Error(
        "Expected a template release tag or an explicit full commit with --to (tags only for adoption or --signed)",
      );
    if (o.apply && !o.planId)
      throw Error("Applying a commit requires --plan-id from a reviewed plan");
    // Even a locally present object must be obtainable from the selected source.
    if (!o.noFetch)
      git("fetch", "--no-tags", "--no-write-fetch-head", "--", source, release);
    if (git("cat-file", "-t", release) !== "commit")
      throw Error("Expected a commit object");
  }
  const to = resolve(release);
  const from = o.from ?? prior.version ?? o.setBaseline;
  if (!from) throw Error("Specify the original release using --from");
  if (prior.version && o.from && o.from !== prior.version)
    throw Error("Cannot replace recorded baseline");
  if (o.setBaseline && (prior.version || o.only || o.exclude || o.from))
    throw Error("Only initial baseline adoption is supported");
  if (prior.commit && prior.template !== source)
    throw Error("Template origin changed");
  const head = git("rev-parse", "HEAD");
  const override = overrides(readJSON(root, ".template/overrides.json", {}));
  const disabled = override.disabledModules ?? [];
  if (disabled.some((g) => !["firebase", "sqlite", "native"].includes(g)))
    throw Error("Expected optional module");
  const selected = select(o, disabled);
  const target = compatibility(git, to.commit);
  const initial = resolve(
    from,
    prior.commit ??
      (!prior.modified && prior.version ? prior.sourceCommit : undefined),
  );
  if (
    !o.to &&
    !o.setBaseline &&
    !o.apply &&
    !o.signed &&
    !o.planId &&
    !o.only &&
    !o.exclude &&
    !prior.groups &&
    initial.commit !== to.commit &&
    git.invoke(
      ["merge-base", "--is-ancestor", to.commit, initial.commit],
      undefined,
      true,
    ).status === 0
  )
    return o.json
      ? show({
          status: "up-to-date",
          latest: to,
          baseline: initial,
          changes: [],
        })
      : log(
          "No newer template release. Latest tag " +
            to.version +
            " predates your baseline.",
        );
  const sourceContract = compatibility(git, initial.commit);
  const bootstrap = !!target && !sourceContract;
  const norian =
    target?.migrations.includes("005-norian") &&
    !sourceContract?.migrations.includes("005-norian");
  const migrateNotifications =
    target?.migrations.includes(notifications.id) &&
    !sourceContract?.migrations.includes(notifications.id);
  if (migrateNotifications && selected.length !== groups.length)
    throw Error("Notifications migration requires all groups");
  if (norian && selected.length !== groups.length)
    throw Error("Design migration requires all groups");
  if ((bootstrap || !current) && selected.length !== groups.length)
    throw Error("Initial migration requires all groups");
  const legacy = bootstrap ? legacyProfile(git) : undefined;
  const profile =
    prior.profile ||
    bootstrap ||
    (target &&
      fs.existsSync(path.join(root, "config/app.json")) &&
      !fs.existsSync(path.join(root, "starter/distribution.json")))
      ? {
          ...prior.profile,
          ...inspect(root),
          mode: fs.existsSync(path.join(root, "testing/example-audit.mjs"))
            ? "example"
            : "clean",
          ...legacy,
        }
      : undefined;
  if (
    profile &&
    ((disabled.includes("firebase") && profile.firebase) ||
      (disabled.includes("sqlite") && profile.sqlite) ||
      (disabled.includes("native") &&
        profile.platforms.some((p) => p !== "web")))
  )
    throw Error("Disable active capabilities before excluding their module");
  const right = render(root, git, to.commit, profile);
  const policy = validated(at(git, right));
  if (policy.schemaVersion === 2 && !target)
    throw Error("Missing compatibility metadata");
  const available = git("ls-tree", "-r", "-z", "--name-only", right).split(
    "\0",
  );
  for (const p of policy.sync)
    if (!available.some((f) => f === p || f.startsWith(p + "/")))
      throw Error("Missing shared path " + p);
  const versions = {},
    ranges = new Map();
  for (const group of groups) {
    const pin = prior.groups?.[group];
    const base = pin ? resolve(pin.version, pin.commit) : initial;
    versions[group] = base;
    if (!selected.includes(group)) continue;
    if (
      git.invoke(
        ["merge-base", "--is-ancestor", base.commit, to.commit],
        undefined,
        true,
      ).status !== 0
    )
      throw Error(
        "Target " +
          to.version +
          " does not descend from " +
          group +
          " baseline " +
          base.version +
          ". Select a newer release or an explicit descendant commit with --to.",
      );
    versions[group] = to;
    if (base.commit === to.commit) continue;
    if (!ranges.has(base.commit))
      ranges.set(base.commit, {
        left: render(root, git, base.commit, profile),
        right,
        groups: [],
      });
    ranges.get(base.commit).groups.push(group);
  }
  if (!ranges.size && !o.setBaseline)
    return o.json ? show({ to, rows: [] }) : log("No changes to sync.");
  const rows = [];
  const scratch = tx.create();
  let retained = false;
  try {
    for (const range of ranges.values()) {
      const previous = at(git, range.left);
      const entries = planRange(git, range, {
        policy,
        previous,
        current: current ?? policy,
        override,
        norian,
        migrateNotifications,
        webOnly:
          profile?.platforms.length === 1 && profile.platforms[0] === "web",
        bootstrap: bootstrap || (!previous && from === "v0.1.0-template"),
      });
      simulate(git, tx, range, entries);
      for (const row of entries.filter(blocked)) {
        for (const [dir, oid] of [
          ["base", row.base],
          ["incoming", row.next],
        ])
          if (oid)
            put(
              tx.dir,
              dir + "/" + row.file,
              git.invoke(["cat-file", "blob", oid], undefined, false, null)
                .stdout,
            );
      }
      rows.push(...entries);
    }
    const migrations = bootstrap
      ? target.migrations
      : [
          ...(norian ? ["005-norian"] : []),
          ...(migrateNotifications ? [notifications.id] : []),
        ];
    const id = planId(
      head,
      rows,
      {
        versions,
        source,
        file,
        migrations,
        selected,
        profile,
        signed: !!o.signed,
      },
      override,
    );
    const unified = Object.values(versions).every(
      (v) => v.commit === to.commit,
    );
    const state = {
      ...prior,
      schemaVersion: 2,
      template: source,
      ...(unified ? to : initial),
      groups: versions,
      profile,
      modified: false,
      migrations: [...new Set([...(prior.migrations ?? []), ...migrations])],
    };
    const report = {
      id,
      head,
      from,
      to,
      profile,
      selected,
      migrations,
      breaking: Boolean(target?.breaking || norian),
      signed: !!o.signed,
      counts: Object.fromEntries(
        ["patch", "seed", "combine", "preserve", "review", "conflict"].map(
          (action) => [action, rows.filter((r) => r.action === action).length],
        ),
      ),
      rows,
    };
    if (o.diff) report.patch = scratch("diff", "--binary", "HEAD");
    const exposed = rows.some(
      (r) => r.file === ".gitignore" && r.action === "patch",
    )
      ? newlyVisible(git, scratch)
      : [];
    if (o.json) show({ ...report, newlyVisible: exposed });
    else {
      log("To: " + to.version + "\nPlan: " + id);
      log(
        "Groups: " +
          selected.join(", ") +
          "\nActions: " +
          JSON.stringify(report.counts),
      );
      if (exposed.length)
        log(
          "Review locally ignored paths before staging. Candidate rules may expose " +
            JSON.stringify(exposed),
        );
      if (profile) log("Profile: " + JSON.stringify(profile));
      if (report.breaking)
        log("Breaking release. Review migration notes before applying.");
      if (migrations.length) log("Migrations: " + migrations.join(", "));
      for (const r of rows.filter((r) => o.diff || o.apply || !blocked(r)))
        log(
          [r.group, r.kind, r.action, r.file, r.reason]
            .filter(Boolean)
            .join(" "),
        );
      if (o.diff) log(report.patch);
    }
    if (o.planId && o.planId !== id) throw Error("Stale plan");
    if (!o.apply && !o.setBaseline) {
      if (!o.json) {
        log("Preview only");
        const pending = rows.filter(blocked);
        if (pending.length || exposed.length || report.breaking) {
          log(
            "Review before applying. Inspect template:diff with the same selectors and check docs/template-updates.md.",
          );
          for (const row of pending)
            log("Review " + row.file + (row.reason ? " — " + row.reason : ""));
        } else if (
          !o.from &&
          !o.only &&
          !o.exclude &&
          !o.template &&
          !o.state &&
          !o.noFetch &&
          !o.signed
        ) {
          log(
            "After reviewing the diff, apply this exact plan with npm run template:apply -- --to " +
              to.version +
              " --plan-id " +
              id,
          );
        } else {
          log(
            "After review use template:apply with the same selectors and --plan-id " +
              id,
          );
        }
      }
      if (rows.some(blocked)) throw Error("Review required");
      return;
    }
    const p = { ...report, state, file };
    tx.save(p);
    retained = true;
    finish(root, tx, p, false, check);
    log("Validated and staged. Review git diff --cached.");
  } finally {
    if (!retained) tx.clear();
  }
}
export function run(
  argv,
  {
    cwd = process.cwd(),
    log = console.log,
    logError = console.error,
    verifyMigration = verifyProject,
  } = {},
) {
  try {
    execute(path.resolve(cwd), parseArgs(argv), log, verifyMigration);
    return 0;
  } catch (e) {
    logError(e.message);
    return 1;
  }
}
if (
  process.argv[1] &&
  fileURLToPath(import.meta.url) === path.resolve(process.argv[1])
)
  process.exitCode = run(process.argv.slice(2));
