import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { z } from "zod";
const weights = {
  hierarchy: 12,
  composition: 12,
  usability: 15,
  typography: 8,
  color: 8,
  alignment: 8,
  consistency: 8,
  responsive: 10,
  accessibility: 10,
  identity: 5,
  finish: 4,
};
const evidence = z.string().trim().min(1);
export function score(values) {
  const review = z
    .strictObject({
      criteria: z.strictObject(
        Object.fromEntries(
          Object.keys(weights).map((key) => [
            key,
            z.object({ rating: z.number().min(0).max(5), evidence }),
          ]),
        ),
      ),
      blockers: z.array(evidence),
    })
    .parse(values);
  const total =
    Math.round(
      Object.entries(weights).reduce(
        (sum, [key, value]) => sum + (value * review.criteria[key].rating) / 5,
        0,
      ) * 100,
    ) / 100;
  const entries = Object.entries(review.criteria);
  const blockers = [...review.blockers];
  for (const key of ["usability", "responsive", "accessibility"]) {
    if (review.criteria[key].rating < 3)
      blockers.push(`${key} below the minimum of 3/5`);
  }
  const weak = entries
    .filter(([, item]) => item.rating < 3)
    .map(([key]) => key);
  const repeated = new Set(entries.map(([, item]) => item.evidence)).size === 1;
  const grade = () => {
    if (blockers.length) return "blocked";
    if (repeated) return "review";
    if (total >= 90 && !weak.length)
      return total >= 95 ? "excellent" : "approved";
    if (total >= 80) return "adjust";
    return total >= 70 ? "review" : "rethink";
  };
  return { ...review, blockers, weak, repeated, total, verdict: grade() };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const file = process.argv[2];
  const result = file
    ? score(JSON.parse(readFileSync(file, "utf8")))
    : {
        criteria: Object.fromEntries(
          Object.keys(weights).map((key) => [key, { rating: 0, evidence: "" }]),
        ),
        blockers: [],
      };
  console.log(JSON.stringify(result, null, 2));
  if (result.blockers.length) process.exitCode = 1;
}
