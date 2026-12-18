// Compare prose by heading and Markdown table rows by their first cell.
function sections(text) {
  const result = new Map();
  for (const section of text.split(/(?=^## )/m)) {
    const key = section.split("\n")[0];
    if (result.has(key)) throw Error("Duplicate heading " + key);
    result.set(key, section);
  }
  return result;
}
function rows(section) {
  const result = new Map();
  let n = 0;
  for (const line of section.split("\n")) {
    const key = line.startsWith("| ")
      ? line
          .split("|")[1]
          .trim()
          .replace(/\[.*?\]\((.*?)\)/, "$1")
          .replace(/^(\x60npm run [^ \x60]+).*/, "$1")
      : "#" + n++;
    if (result.has(key)) throw Error("Duplicate index key " + key);
    result.set(key, line);
  }
  return result;
}
function combine(a, b, c, nested) {
  const output = [];
  const order = [...c.keys()];
  for (const [i, key] of [...b.keys()].entries())
    if (!order.includes(key)) {
      const prev = [...b.keys()][i - 1];
      order.splice(order.indexOf(prev) + 1, 0, key);
    }
  for (const k of order) {
    const base = a.get(k),
      local = b.get(k),
      next = c.get(k);
    if (local === base) output.push(next);
    else if (next === base || local === next || k === "## Current State")
      output.push(local);
    else if (!nested && base && local && next)
      output.push(combine(rows(base), rows(local), rows(next), k));
    else
      throw Error(
        "Conflicting index entry " +
          (nested || "") +
          " " +
          (k.startsWith("#") ? "prose line " + (Number(k.slice(1)) + 1) : k),
      );
  }
  return output.filter((v) => v !== undefined).join(nested ? "\n" : "");
}
export function mergeIndex(file, base, local, next) {
  return combine(sections(base), sections(local), sections(next), "");
}
