import { digest } from "./state.mjs";
const tag = /^v\d+\.\d+\.\d+-template$/;
const oid = /^(?:[0-9a-f]{40}|[0-9a-f]{64})$/;
export function releases(git, source, options) {
  if (
    !source ||
    source.startsWith("-") ||
    /::|[\s?#]|^https?:\/\/[^/]*@|^\w+:\/\/[^/]*:[^/]*@/i.test(source)
  )
    throw Error("Use a credential-free template URL or path");
  const cache = "refs/template-sync/" + digest(source) + "/";
  const prefix = options.noFetch ? "refs/tags/" : cache;
  if (!options.noFetch) {
    const refs = git(
      "ls-remote",
      "--tags",
      "--refs",
      "--",
      source,
      "v*-template",
    );
    const specs = [];
    for (const line of refs.split("\n").filter(Boolean)) {
      const [hash, ref] = line.split("\t"),
        name = ref.slice(10);
      if (!tag.test(name)) continue;
      const known = git.invoke(
        ["rev-parse", "--verify", cache + name],
        undefined,
        true,
      );
      if (!known.status && known.stdout.trim() !== hash)
        throw Error("Moved template tag " + name);
      if (known.status) specs.push(hash + ":" + cache + name);
    }
    if (specs.length) git("fetch", "--no-tags", "--", source, ...specs);
  }
  const tags = git(
    "for-each-ref",
    "--sort=version:refname",
    "--format=%(refname)",
    prefix,
  )
    .split("\n")
    .map((s) => s.slice(prefix.length))
    .filter((s) => tag.test(s));
  function resolve(version, pin) {
    if (oid.test(version) && !options.signed) {
      if (
        git.invoke(["cat-file", "-e", version + "^{commit}"], undefined, true)
          .status &&
        !options.noFetch
      )
        git("fetch", "--no-tags", "--", source, version);
    } else if (!tags.includes(version))
      throw Error("Unknown template release tag " + version);
    const ref = tags.includes(version) ? prefix + version : version;
    if (options.signed) git("verify-tag", ref);
    const commit = git("rev-parse", "--verify", ref + "^{commit}");
    if (pin && pin !== commit) throw Error("Changed release pin " + version);
    return { version, commit };
  }
  return { tags, resolve };
}
