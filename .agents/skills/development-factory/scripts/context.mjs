import fs from "node:fs";
import path from "node:path";
import { createHash, randomUUID } from "node:crypto";
import { spawnSync } from "node:child_process";
import { writeImmutable } from "./capture.mjs";

const hash = (bytes) => createHash("sha256").update(bytes).digest("hex");

function containedFile(root, relative) {
  if (
    typeof relative !== "string" ||
    path.isAbsolute(relative) ||
    relative.split(/[\\/]/).includes("..")
  )
    throw new Error("Context path must be relative without traversal");
  const file = path.resolve(root, relative);
  const resolved = fs.realpathSync(file);
  const inside = path.relative(fs.realpathSync(root), resolved);
  if (
    inside === ".." ||
    inside.startsWith(`..${path.sep}`) ||
    path.isAbsolute(inside)
  )
    throw new Error("Context path escapes its root");
  if (!fs.statSync(resolved).isFile())
    throw new Error("Context evidence must be a regular file");
  return file;
}

export function snapshotContext(state, spec, root, git, env) {
  const head = git(root, "rev-parse", "HEAD");
  if (!state.prepared && head !== state.baseHead)
    throw new Error(
      "Context checkout HEAD differs from the recorded run baseline; plan from the baseline checkout",
    );
  const evidence = spec.contextEvidence.map((entry) => {
    const bytes = fs.readFileSync(containedFile(root, entry.path));
    if (!state.prepared) {
      const selectedPath = `:(literal)${entry.path}`;
      const check = (args, mismatch) => {
        const result = spawnSync("git", ["--no-optional-locks", ...args], {
          cwd: root,
          env,
          stdio: ["ignore", "ignore", "pipe"],
          encoding: "utf8",
        });
        if (result.error || result.signal || ![0, 1].includes(result.status))
          throw new Error(
            `Cannot verify context ${entry.path} against the recorded baseline: ${result.error?.message || result.stderr || result.signal || result.status}`,
          );
        if (result.status === 1)
          throw new Error(`Context ${entry.path} ${mismatch}`);
      };
      check(
        ["ls-files", "--error-unmatch", "--", selectedPath],
        "is not tracked in the baseline checkout",
      );
      // Git applies checkout normalization/filters; hashes still identify actual bytes.
      // Check the index too: staged changes can be hidden by restoring checkout bytes.
      for (const index of [[], ["--cached"]])
        check(
          ["diff", "--quiet", "--no-ext-diff", "--no-textconv", ...index, state.baseHead, "--", selectedPath],
          "differs from the recorded baseline",
        );
    }
    return { ...entry, sha256: hash(bytes), bytes: bytes.length };
  });
  // Checkout identity is provenance, but identical bytes across prepare are not drift.
  const contentHash = hash(
    JSON.stringify(
      evidence.map(({ path: name, sha256 }) => ({ path: name, sha256 })),
    ),
  );
  return {
    version: 1,
    runId: state.id,
    baseHead: state.baseHead,
    source: { root, head, kind: state.prepared ? "worktree" : "baseline" },
    contentHash,
    evidence,
  };
}

export function storeContext(directory, state, snapshot) {
  const manifest = {
    ...snapshot,
    specVersion: state.specVersion,
    specHash: state.specHash,
  };
  const relative = `artifacts/context-v${state.specVersion}-${randomUUID()}.json`;
  const bytes = `${JSON.stringify(manifest, null, 2)}\n`;
  writeImmutable(path.join(directory, relative), bytes);
  return {
    path: relative,
    sha256: hash(bytes),
    contentHash: snapshot.contentHash,
  };
}

export function inspectContext(directory, state, root, worktreeError) {
  const unavailable = (reason) => ({
    status: "unavailable",
    replanNeeded: true,
    reason,
    evidence: [],
  });
  if (!state.contextProvenance)
    return unavailable(
      "No recorded context manifest; replan to establish provenance",
    );
  try {
    const artifactPath = containedFile(directory, state.contextProvenance.path);
    const bytes = fs.readFileSync(artifactPath);
    if (hash(bytes) !== state.contextProvenance.sha256)
      throw new Error("Context manifest hash mismatch");
    const manifest = JSON.parse(bytes);
    if (
      manifest.version !== 1 ||
      manifest.runId !== state.id ||
      manifest.specVersion !== state.specVersion ||
      manifest.specHash !== state.specHash
    )
      throw new Error("Context manifest identity mismatch");
    const evidence = manifest.evidence.map((entry) => {
      const absolutePath = path.resolve(root, entry.path);
      if (worktreeError)
        return {
          ...entry,
          absolutePath,
          status: "unavailable",
          currentSha256: null,
        };
      try {
        const currentSha256 = hash(
          fs.readFileSync(containedFile(root, entry.path)),
        );
        return {
          ...entry,
          absolutePath,
          currentSha256,
          status: currentSha256 === entry.sha256 ? "current" : "drifted",
        };
      } catch (error) {
        return {
          ...entry,
          absolutePath,
          currentSha256: null,
          status: error.code === "ENOENT" ? "missing" : "unavailable",
        };
      }
    });
    const drifted = evidence.some((entry) => entry.status !== "current");
    return {
      status: drifted ? "drifted" : "current",
      replanNeeded: drifted,
      artifactPath,
      sha256: state.contextProvenance.sha256,
      source: manifest.source,
      contentHash: manifest.contentHash,
      evidence,
    };
  } catch (error) {
    return unavailable(error.message);
  }
}

export function contextInput(directory, relative) {
  const inputPath = path.resolve(directory, relative);
  try {
    const bytes = fs.readFileSync(containedFile(directory, relative));
    return {
      path: inputPath,
      sha256: hash(bytes),
      bytes: bytes.length,
      text: bytes.length <= 65536 ? bytes.toString("utf8") : null,
      truncated: bytes.length > 65536,
    };
  } catch {
    return { path: inputPath, status: "unavailable" };
  }
}
