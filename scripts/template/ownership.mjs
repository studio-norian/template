export const inside = (p, f) => f === p || f.startsWith(p + "/");
export const matches = (list, f) => list?.some((p) => inside(p, f)) ?? false;
export const safe = (f) =>
  typeof f === "string" &&
  f.length > 0 &&
  !/[\\:\x00-\x1f]/.test(f) &&
  f
    .split("/")
    .every((p) => p && p !== "." && p !== ".." && p.toLowerCase() !== ".git");
export function validatePolicies(m) {
  const errors = [];
  if (![1, 2].includes(m.schemaVersion))
    errors.push("schemaVersion must be 1 or 2");
  const seen = new Set();
  for (const k of [
    "sync",
    "local",
    "regenerate",
    "managed",
    "structured",
    "manual",
    "seed",
    "retired",
  ]) {
    const entries = m[k] ?? [];
    if (!Array.isArray(entries)) {
      errors.push(k + " must be an array");
      continue;
    }
    for (const p of entries) {
      if (!safe(p)) {
        errors.push("unsafe " + k + " path " + p);
        continue;
      }
      if (seen.has(k + p)) errors.push("duplicate " + k + " path " + p);
      seen.add(k + p);
      if (k === "local" || k === "regenerate") {
        for (const s of Array.isArray(m.sync) ? m.sync : [])
          if (safe(s) && (inside(s, p) || inside(p, s)))
            errors.push(
              k +
                " path " +
                p +
                (k === "local"
                  ? " overlaps sync path "
                  : " inside sync path ") +
                s,
            );
      }
    }
  }
  if (!Array.isArray(m.sync) || !m.sync.length)
    errors.push("sync must be a non-empty array");
  if (!m.template || typeof m.template !== "string")
    errors.push("template must be a non-empty string");
  for (const k of ["managed", "structured", "manual"])
    for (const p of Array.isArray(m[k]) ? m[k] : []) {
      if (!Array.isArray(m.sync) || !matches(m.sync, p))
        errors.push(k + " must refine a sync path");
      for (const other of ["managed", "structured", "manual"])
        if (k !== other && Array.isArray(m[other]) && matches(m[other], p))
          errors.push("ambiguous strategy for " + p);
    }
  return errors;
}
export function overrides(value = {}) {
  for (const [key, paths] of Object.entries(value)) {
    if (
      !["protect", "manual", "disabledModules"].includes(key) ||
      !Array.isArray(paths) ||
      !paths.every(safe)
    )
      throw Error("Invalid override " + key);
  }
  return value;
}
export function strategy(
  file,
  { policy, current, previous, override, bootstrap },
) {
  if (!safe(file)) throw Error("Unsafe release path " + file);
  if (
    matches(override.protect, file) ||
    inside(".template/history", file) ||
    file === ".template-sync.json"
  )
    return "local";
  if (file === ".template/overrides.json" && matches(previous?.seed, file))
    return "local";
  if (matches(override.manual, file)) return "manual";
  if (
    matches(policy.seed, file) &&
    (!previous || !matches(previous.seed, file))
  )
    return "seed";
  if (matches(current.local, file) && !bootstrap) return "local";
  if (matches(current.manual, file)) return "manual";
  if (
    matches(policy.local, file) &&
    !bootstrap &&
    !matches(policy.regenerate, file)
  )
    return "local";
  if (matches(policy.regenerate, file)) return "generated";
  if (matches(policy.retired, file)) return "retired";
  if (!matches(policy.sync, file))
    return matches(previous?.sync, file) ? "retired" : "local";
  for (const k of ["manual", "structured", "managed"])
    if (matches(policy[k], file)) return k;
  return "merge";
}
