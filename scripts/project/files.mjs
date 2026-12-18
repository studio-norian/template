import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { format, resolveConfig, getFileInfo } from "prettier";
export const read = (f) => fs.readFileSync(f, "utf8");
export const json = (f) => JSON.parse(read(f));
export const hash = (f) =>
  createHash("sha256").update(fs.readFileSync(f)).digest("hex");
export const encode = (obj) => JSON.stringify(obj, null, 2) + "\n";
export async function apply(plan, write) {
  const before = new Map();
  for (const [f, data] of plan) {
    if (path.isAbsolute(f) || f.split(/[\\/]/).includes(".."))
      throw Error("Unsafe path " + f);
    let p = f;
    while (p !== ".") {
      if (fs.lstatSync(p, { throwIfNoEntry: false })?.isSymbolicLink())
        throw Error("Refusing symlink " + p);
      p = path.dirname(p);
    }
    before.set(f, fs.existsSync(f) ? fs.readFileSync(f) : null);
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
  } catch (e) {
    for (const [f, data] of before) save(f, data);
    throw e;
  }
}
