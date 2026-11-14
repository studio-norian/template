export function withoutFences(text) {
  let fence;
  return text.split(/\r?\n/).map((line) => {
    const marker = line.match(/^\s{0,3}(`{3,}|~{3,})/);
    if (marker) {
      if (!fence) fence = marker[1];
      else if (marker[1][0] === fence[0] && marker[1].length >= fence.length) fence = undefined;
      return "";
    }
    return fence ? "" : line;
  }).join("\n");
}

export function anchors(text) {
  const body = withoutFences(text);
  const result = new Set();
  const slugs = new Set();
  for (const match of body.matchAll(/<(?:a|[a-z][\w-]*)\b[^>]*\b(?:id|name)=["']([^"']+)["'][^>]*>/gi)) result.add(match[1]);
  const lines = body.split("\n");
  for (let index = 0; index < lines.length; index++) {
    let heading = lines[index].match(/^\s{0,3}#{1,6}\s+(.+?)\s*#*\s*$/)?.[1];
    if (!heading && lines[index].trim() && /^\s{0,3}(?:=+|-+)\s*$/.test(lines[index + 1] ?? "")) heading = lines[index];
    if (!heading) continue;
    const base = heading.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&(?:lt|gt|quot|apos);/g, "").toLowerCase().replace(/[^\p{L}\p{M}\p{N}_\-\s]/gu, "").replace(/\s/g, "-");
    let slug = base;
    let suffix = 0;
    while (slugs.has(slug)) slug = `${base}-${++suffix}`;
    slugs.add(slug);
    result.add(slug);
  }
  return result;
}
