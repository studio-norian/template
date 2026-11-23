import fs from "node:fs";

const LOCK_TEXT_CONTROL_RE =
  /[\u0000-\u001f\u007f-\u009f\u061c\u200b-\u200f\u2028-\u202e\u2060-\u2069\ufeff]/g;

export function safeLockText(value, fallback = "unknown") {
  if (typeof value !== "string" && typeof value !== "number") return fallback;
  const text = String(value)
    .replace(LOCK_TEXT_CONTROL_RE, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 120);
  return text || fallback;
}

export function createOwnerLock(lockPath, owner) {
  const temporary = `${lockPath}.creating-${owner.nonce}`;
  let created = false;
  try {
    fs.writeFileSync(temporary, `${JSON.stringify(owner, null, 2)}\n`, {
      flag: "wx",
      mode: 0o600,
    });
    created = true;
    // Publish complete owner content atomically without replacing any existing path.
    // A crash before linking leaves only this unique temp file, never an ownerless lock.
    fs.linkSync(temporary, lockPath);
  } catch (error) {
    throw error;
  } finally {
    if (created && fs.existsSync(temporary)) fs.rmSync(temporary);
  }
}

export function processAlive(pid) {
  if (!Number.isInteger(pid) || pid < 1) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    if (error.code === "ESRCH") return false;
    if (error.code === "EPERM") return true;
    throw error;
  }
}

export function processGroupAlive(processGroupId) {
  if (process.platform === "win32") return null;
  if (!Number.isInteger(processGroupId) || processGroupId < 1) return false;
  try {
    process.kill(-processGroupId, 0);
    return true;
  } catch (error) {
    if (error.code === "ESRCH") return false;
    if (error.code === "EPERM") return true;
    throw error;
  }
}

export function readLockOwner(lockPath, label) {
  try {
    const owner = JSON.parse(fs.readFileSync(lockPath, "utf8"));
    if (!owner || typeof owner !== "object" || Array.isArray(owner))
      throw new Error("owner must be a JSON object");
    return owner;
  } catch (error) {
    throw new Error(
      `Could not inspect ${label}: ${safeLockText(error.message, "invalid lock owner")}`,
    );
  }
}
