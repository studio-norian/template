import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const projectRoot = fileURLToPath(new URL("../../", import.meta.url));
export const read = (root, file) =>
  fs.readFileSync(path.join(root, file), "utf8");
export const json = (root, file) => JSON.parse(read(root, file));
export const exists = (root, file) => fs.existsSync(path.join(root, file));
export function files(root, directory) {
  if (!exists(root, directory)) return [];
  return fs
    .readdirSync(path.join(root, directory), { withFileTypes: true })
    .flatMap((entry) => {
      if (entry.isSymbolicLink()) return [];
      const file = path.posix.join(directory, entry.name);
      return entry.isDirectory() ? files(root, file) : [file];
    });
}
export function report(name, errors) {
  for (const error of errors) console.error(error);
  console.log(`${name}: ${errors.length ? `${errors.length} error(s)` : "OK"}`);
  return errors.length ? 1 : 0;
}
