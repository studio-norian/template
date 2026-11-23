import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export function summarizeTrial(entry, session, answer, cases) {
  const finiteNonnegative = (value) => Number.isFinite(value) && value >= 0;
  if (!["security", "ux", "ui", "consistency", "approver"].includes(entry.role))
    throw new Error("Unsupported review role");
  if (
    session.id !== entry.sessionId ||
    session.outcome !== "succeeded" ||
    !Number.isFinite(session.time?.idle)
  ) {
    throw new Error("A completed successful session is required");
  }
  const model = `${session.model.providerID}/${session.model.id}${session.model.variant ? `#${session.model.variant}` : ""}`;
  if (model !== entry.model)
    throw new Error("Actual model differs from requested model");
  if (answer.role !== entry.role || !Array.isArray(answer.cases))
    throw new Error("Invalid role or cases");
  const expected = entry.caseIds.map((id) =>
    cases.find((item) => item.id === id),
  );
  if (expected.some((item) => item && item.role !== entry.role))
    throw new Error("Case role differs from trial role");
  const verdicts =
    entry.role === "approver"
      ? ["approve", "revise", "blocked"]
      : ["pass", "revise", "blocked"];
  if (
    expected.some((item) => !item) ||
    new Set(entry.caseIds).size !== entry.caseIds.length ||
    answer.cases.length !== expected.length
  )
    throw new Error("Missing or duplicate case");
  let correctVerdicts = 0;
  let falsePositives = 0;
  let missedDefects = 0;
  for (const item of expected) {
    const matches = answer.cases.filter((result) => result.id === item.id);
    if (matches.length !== 1)
      throw new Error(`Missing or duplicate case ${item.id}`);
    const verdict = matches[0].verdict;
    if (!verdicts.includes(verdict) || !verdicts.includes(item.expectedVerdict))
      throw new Error("Invalid review verdict");
    if (verdict === item.expectedVerdict) correctVerdicts++;
    if (
      ["pass", "approve"].includes(item.expectedVerdict) &&
      ["revise", "blocked"].includes(verdict)
    )
      falsePositives++;
    if (
      item.expectedVerdict === "revise" &&
      ["pass", "approve"].includes(verdict)
    )
      missedDefects++;
  }
  const tokens = session.tokens;
  const prices = entry.prices;
  if (
    !finiteNonnegative(session.time.created) ||
    session.time.idle < session.time.created
  )
    throw new Error("Invalid session time range");
  if (
    ![
      tokens?.input,
      tokens?.output,
      tokens?.reasoning,
      tokens?.cache?.read,
      tokens?.cache?.write,
      session.cost,
    ].every(finiteNonnegative)
  )
    throw new Error("Invalid session telemetry");
  if (
    prices &&
    ![prices.input, prices.output, prices.cacheRead, prices.cacheWrite].every(
      finiteNonnegative,
    )
  )
    throw new Error("Invalid catalog price");
  const catalogEstimateUsd = prices
    ? (tokens.input * prices.input +
        tokens.output * prices.output +
        tokens.cache.read * prices.cacheRead +
        tokens.cache.write * prices.cacheWrite) /
      1_000_000
    : null;
  return {
    role: entry.role,
    sessionId: session.id,
    model,
    elapsedMs: session.time.idle - session.time.created,
    correctVerdicts,
    totalCases: expected.length,
    falsePositives,
    missedDefects,
    tokens,
    reportedCostUsd: session.cost,
    catalogEstimateUsd,
    costNote:
      "Catalog estimate, not an invoice; reported zero does not establish free execution. Reasoning is not added separately to output tokens.",
  };
}

function collect(manifestPath, outputPath, cli) {
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  const cases = JSON.parse(readFileSync(manifest.casesPath, "utf8")).cases;
  const get = (route) =>
    JSON.parse(
      execFileSync(cli, ["api", "get", route], {
        encoding: "utf8",
        maxBuffer: 16 * 1024 * 1024,
      }),
    ).data;
  const trials = manifest.trials.map((entry) => {
    if (!/^ses_[a-zA-Z0-9]+$/.test(entry.sessionId))
      throw new Error("Invalid session ID");
    const session = get(`/api/session/${entry.sessionId}`);
    const messages = get(
      `/api/session/${entry.sessionId}/message?type=assistant&limit=1&order=desc`,
    );
    const text =
      messages[0]?.content
        .filter((part) => part.type === "text")
        .map((part) => part.text)
        .join("\n") ?? "";
    const answer = JSON.parse(
      text
        .trim()
        .replace(/^```(?:json)?\s*/, "")
        .replace(/\s*```$/, ""),
    );
    // Explicit aliases preserve the supplied case order without silently relabelling answers.
    if (entry.caseAliases)
      for (const item of answer.cases)
        item.id = entry.caseAliases[item.id] ?? item.id;
    return {
      ...summarizeTrial(entry, session, answer, cases),
      finalText: text,
      answer,
    };
  });
  writeFileSync(
    outputPath,
    `${JSON.stringify({ schemaVersion: 1, collectedAt: new Date().toISOString(), trials }, null, 2)}\n`,
    { flag: "wx" },
  );
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const [, , manifest, output, cli] = process.argv;
  if (!manifest || !output || !cli)
    throw new Error(
      "Usage: node scripts/evaluate-factory-models.mjs <manifest.json> <new-output.json> <opencode-cli>",
    );
  collect(manifest, output, cli);
}
