import { createHash, randomUUID } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync, spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { warningCount } from "../../../../scripts/validation/warnings.mjs";

export { warningCount };

function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === "object")
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((key) => [key, canonical(value[key])]),
    );
  return value;
}

function hash(value) {
  return createHash("sha256").update(value).digest("hex");
}

function hashRecord(record) {
  const { sha256: _sha256, ...payload } = record;
  return hash(JSON.stringify(canonical(payload)));
}

export function writeImmutable(file, content) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const temporary = `${file}.${process.pid}.${randomUUID()}.tmp`;
  let created = false;
  try {
    fs.writeFileSync(temporary, content, { flag: "wx", mode: 0o600 });
    created = true;
    fs.linkSync(temporary, file);
  } finally {
    if (created && fs.existsSync(temporary)) fs.rmSync(temporary);
  }
}

function cleanCaptureEnv() {
  return Object.fromEntries(
    Object.entries(process.env).filter(([key]) => !key.startsWith("GIT_")),
  );
}

function readJsonFile(file, label) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (error) {
    throw new Error(`Could not read ${label}: ${error.message}`);
  }
}

export function readCaptureLaunchClaim(claimFile, nonce) {
  if (!fs.existsSync(claimFile)) return null;
  const claim = readJsonFile(claimFile, "capture launch claim");
  if (claim.nonce !== nonce)
    throw new Error("Capture launch claim nonce does not match active intent");
  if (claim.status === "revoked") return claim;
  if (claim.status !== "claimed" || !Number.isInteger(claim.pid) || !claim.host)
    throw new Error(
      "Capture launch claim has unknown state; manual recovery is required",
    );
  return claim;
}

export function revokeCaptureLaunch(claimFile, nonce, reason) {
  try {
    writeImmutable(
      claimFile,
      `${JSON.stringify(
        {
          nonce,
          status: "revoked",
          reason,
          revokedAt: new Date().toISOString(),
        },
        null,
        2,
      )}\n`,
    );
  } catch (error) {
    if (error.code !== "EEXIST") throw error;
  }
  return readCaptureLaunchClaim(claimFile, nonce);
}

function terminateProcessTree(pid) {
  if (!Number.isInteger(pid) || pid < 1) return;
  try {
    if (process.platform === "win32")
      execFileSync("taskkill", ["/PID", String(pid), "/T", "/F"], {
        stdio: "ignore",
      });
    else process.kill(-pid, "SIGKILL");
  } catch (error) {
    if (error.code !== "ESRCH" && error.status !== 128) throw error;
  }
}

async function executeCommand(command, args, cwd, stdoutFile, stderrFile) {
  const startedAt = new Date().toISOString();
  fs.mkdirSync(path.dirname(stdoutFile), { recursive: true });
  const stdoutStream = fs.createWriteStream(stdoutFile, {
    flags: "wx",
    mode: 0o600,
  });
  const stderrStream = fs.createWriteStream(stderrFile, {
    flags: "wx",
    mode: 0o600,
  });
  const stdoutDone = new Promise((done) => stdoutStream.once("close", done));
  const stderrDone = new Promise((done) => stderrStream.once("close", done));
  return new Promise((resolve, reject) => {
    let spawnError = null;
    let streamError = null;
    let child;
    const handleStreamError = (error) => {
      streamError ??= error;
      child?.kill("SIGTERM");
    };
    stdoutStream.on("error", handleStreamError);
    stderrStream.on("error", handleStreamError);
    try {
      child = spawn(command, args, {
        cwd,
        env: cleanCaptureEnv(),
        stdio: ["ignore", "pipe", "pipe"],
        shell: false,
        detached: false,
      });
      child.stdout.pipe(stdoutStream);
      child.stderr.pipe(stderrStream);
      child.once("error", (error) => {
        spawnError = error;
        stderrStream.write(`${error.message}\n`);
      });
    } catch (error) {
      spawnError = error;
      child?.kill("SIGTERM");
      stdoutStream.end();
      stderrStream.end(`${error.message}\n`);
    }
    child?.once("close", async (status, signal) => {
      try {
        await Promise.all([stdoutDone, stderrDone]);
        if (streamError) throw streamError;
        resolve({
          startedAt,
          completedAt: new Date().toISOString(),
          exitCode: spawnError ? 127 : Number.isInteger(status) ? status : 128,
          signal: signal ?? null,
          error: spawnError?.message ?? null,
        });
      } catch (error) {
        reject(error);
      }
    });
    if (!child) {
      Promise.all([stdoutDone, stderrDone]).then(() => {
        reject(spawnError ?? new Error("Could not start capture command"));
      });
    }
  });
}

export async function runCaptureWorker(
  launchFile,
  { beforeClaim = async () => {} } = {},
) {
  const launch = readJsonFile(launchFile, "capture launch specification");
  await beforeClaim();
  const claim = {
    nonce: launch.nonce,
    status: "claimed",
    host: os.hostname(),
    pid: process.pid,
    processGroupId: process.platform === "win32" ? null : process.pid,
    claimedAt: new Date().toISOString(),
  };
  try {
    writeImmutable(launch.claimFile, `${JSON.stringify(claim, null, 2)}\n`);
  } catch (error) {
    if (error.code === "EEXIST") return 125;
    throw error;
  }
  const result = await executeCommand(
    launch.command,
    launch.args,
    launch.cwd,
    launch.stdoutFile,
    launch.stderrFile,
  );
  writeImmutable(
    launch.resultFile,
    `${JSON.stringify({ nonce: launch.nonce, ...result }, null, 2)}\n`,
  );
  return result.exitCode;
}

export function executeCapture(
  command,
  args,
  cwd,
  {
    launchFile,
    claimFile,
    resultFile,
    stdoutFile,
    stderrFile,
    nonce,
    onStarted,
  },
) {
  writeImmutable(
    launchFile,
    `${JSON.stringify(
      {
        command,
        args,
        cwd,
        claimFile,
        resultFile,
        stdoutFile,
        stderrFile,
        nonce,
      },
      null,
      2,
    )}\n`,
  );
  const runner = fileURLToPath(
    new URL("./capture-runner.mjs", import.meta.url),
  );
  return new Promise((resolve, reject) => {
    let child;
    let launchError = null;
    try {
      child = spawn(process.execPath, [runner, launchFile], {
        cwd,
        env: cleanCaptureEnv(),
        stdio: "ignore",
        shell: false,
        detached: process.platform !== "win32",
      });
    } catch (error) {
      reject(error);
      return;
    }
    child.once("error", (error) => {
      launchError ??= error;
    });
    child.once("close", (status, signal) => {
      if (launchError) {
        reject(launchError);
        return;
      }
      if (!fs.existsSync(resultFile)) {
        reject(
          new Error(
            `Capture launcher exited without a result (status ${status ?? "signal"}, signal ${signal ?? "none"}); reconcile the launch claim before retrying`,
          ),
        );
        return;
      }
      try {
        const result = readJsonFile(resultFile, "capture worker result");
        if (result.nonce !== nonce)
          throw new Error(
            "Capture worker result nonce does not match active intent",
          );
        resolve({
          ...result,
          stdout: fs.readFileSync(stdoutFile),
          stderr: fs.readFileSync(stderrFile),
        });
      } catch (error) {
        reject(error);
      }
    });
    try {
      if (!Number.isInteger(child.pid))
        throw new Error("Capture launcher did not expose a process ID");
      onStarted(child.pid);
    } catch (error) {
      launchError = error;
      try {
        revokeCaptureLaunch(
          claimFile,
          nonce,
          "Capture launcher could not persist its process identity",
        );
      } catch {
        // The recorded claim remains the recovery source if revocation loses the race.
      }
      terminateProcessTree(child.pid);
    }
  });
}

export function storeCapture(runDirectory, input) {
  const id = input.id ?? randomUUID();
  const stdoutPath = `artifacts/captures/${id}.stdout`;
  const stderrPath = `artifacts/captures/${id}.stderr`;
  const recordPath = `artifacts/captures/${id}.json`;
  const stdout = Buffer.isBuffer(input.stdout)
    ? input.stdout
    : Buffer.from(input.stdout ?? "");
  const stderr = Buffer.isBuffer(input.stderr)
    ? input.stderr
    : Buffer.from(input.stderr ?? "");
  const record = {
    id,
    runId: input.runId,
    round: input.round,
    specHash: input.specHash,
    target: input.target,
    phase: input.phase,
    command: input.command,
    args: input.args,
    cwd: input.cwd,
    startedAt: input.startedAt,
    completedAt: input.completedAt,
    exitCode: input.exitCode,
    signal: input.signal ?? null,
    error: input.error ?? null,
    before: input.before,
    after: input.after,
    stdoutPath,
    stderrPath,
    stdoutSha256: hash(stdout),
    stderrSha256: hash(stderr),
    warningCount: warningCount(
      Buffer.concat([stdout, Buffer.from("\n"), stderr]).toString("utf8"),
    ),
    recordPath,
  };
  record.sha256 = hashRecord(record);
  writeImmutable(path.join(runDirectory, stdoutPath), stdout);
  writeImmutable(path.join(runDirectory, stderrPath), stderr);
  writeImmutable(
    path.join(runDirectory, recordPath),
    `${JSON.stringify(record, null, 2)}\n`,
  );
  return record;
}

export function loadCapture(runDirectory, id) {
  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      id,
    )
  )
    throw new Error(`Invalid capture evidence ID ${id}`);
  const recordPath = path.join(
    runDirectory,
    "artifacts",
    "captures",
    `${id}.json`,
  );
  if (!fs.existsSync(recordPath))
    throw new Error(`capture evidence ${id} does not exist`);
  let record;
  try {
    record = JSON.parse(fs.readFileSync(recordPath, "utf8"));
  } catch (error) {
    throw new Error(`capture evidence ${id} is invalid: ${error.message}`);
  }
  if (
    record.id !== id ||
    record.recordPath !== `artifacts/captures/${id}.json` ||
    record.stdoutPath !== `artifacts/captures/${id}.stdout` ||
    record.stderrPath !== `artifacts/captures/${id}.stderr`
  )
    throw new Error(`capture evidence ${id} has an invalid identity`);
  const stdout = fs.readFileSync(path.join(runDirectory, record.stdoutPath));
  const stderr = fs.readFileSync(path.join(runDirectory, record.stderrPath));
  if (
    record.stdoutSha256 !== hash(stdout) ||
    record.stderrSha256 !== hash(stderr)
  )
    throw new Error(`capture evidence ${id} output hash does not match`);
  if (record.sha256 !== hashRecord(record))
    throw new Error(`capture evidence ${id} record hash does not match`);
  if (
    record.warningCount !==
    warningCount(
      Buffer.concat([stdout, Buffer.from("\n"), stderr]).toString("utf8"),
    )
  )
    throw new Error(
      `capture evidence ${id} warning count does not match output`,
    );
  return record;
}

export function captureOutput(runDirectory, record, stream = "stdout") {
  const relative = stream === "stderr" ? record.stderrPath : record.stdoutPath;
  return fs.readFileSync(path.join(runDirectory, relative), "utf8");
}
