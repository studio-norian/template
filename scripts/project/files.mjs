import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { format, resolveConfig, getFileInfo } from "prettier";
export const read = (f) => fs.readFileSync(f, "utf8").replaceAll("\r\n", "\n");
export const json = (f) => JSON.parse(read(f));
export const hash = (f) =>
  createHash("sha256").update(fs.readFileSync(f)).digest("hex");
export const encode = (obj) => JSON.stringify(obj, null, 2) + "\n";
export async function apply(plan, write, { tracked = [], verify } = {}) {
  const before = new Map();
  const missing = new Set();
  for (const f of new Set([...plan.keys(), ...tracked])) {
    const data = plan.get(f);
    if (path.isAbsolute(f) || f.split(/[\\/]/).includes(".."))
      throw Error("Unsafe path " + f);
    let p = f;
    while (p !== ".") {
      if (fs.lstatSync(p, { throwIfNoEntry: false })?.isSymbolicLink())
        throw Error("Refusing symlink " + p);
      p = path.dirname(p);
      if (!fs.existsSync(p)) missing.add(p);
    }
    before.set(f, fs.existsSync(f) ? fs.readFileSync(f) : null);
    if (!plan.has(f)) continue;
    if (
      typeof data === "string" &&
      !f.startsWith(".agents/") &&
      !f.startsWith("src-tauri/gen/") &&
      (await getFileInfo(f)).inferredParser
    )
      plan.set(
        f,
        await format(data, { ...(await resolveConfig(f)), filepath: f }),
      );
    console.log(
      write ? "Apply" : "Preview",
      data === null ? "delete" : "write",
      f,
    );
  }
  if (!write) return;
  const save = (f, data) => {
    if (data === null) fs.rmSync(f, { force: true });
    else {
      fs.mkdirSync(path.dirname(f), { recursive: true });
      fs.writeFileSync(f, data);
    }
  };
  try {
    for (const [f, data] of plan) save(f, data);
    const errors = await verify?.(".");
    if (errors?.length) throw Error(errors.join("\n"));
  } catch (e) {
    const failures = [e];
    for (const [f, data] of before) {
      try {
        save(f, data);
      } catch (error) {
        failures.push(error);
      }
    }
    for (const dir of [...missing].sort((a, b) => b.length - a.length)) {
      try {
        fs.rmdirSync(dir);
      } catch (error) {
        if (!["ENOENT", "ENOTEMPTY"].includes(error.code)) failures.push(error);
      }
    }
    if (failures.length > 1)
      throw new AggregateError(failures, "Rollback incomplete");
    throw e;
  }
}
