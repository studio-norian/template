import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const severities = new Set(["blocker", "major", "minor", "nit"]);

function normalizeText(value) {
  return typeof value === "string" ? value.trim() : "";
}

function normalizeFinding(finding) {
  if (!finding || typeof finding !== "object") {
    throw new Error("finding must be an object");
  }
  const category = normalizeText(finding.category).toLowerCase();
  const severity = normalizeText(finding.severity).toLowerCase();
  if (!category) throw new Error("finding category is required");
  if (!severities.has(severity)) {
    throw new Error(
      `invalid finding severity ${JSON.stringify(finding.severity)}; use blocker, major, minor or nit`,
    );
  }
  return {
    category,
    severity,
    evidence: normalizeText(finding.evidence),
    fix: normalizeText(finding.fix),
  };
}

export function scoreSubmissions(cases, submissions) {
  if (!cases || !Array.isArray(cases.reviewCases)) {
    throw new Error("cases file must contain reviewCases");
  }
  const vocabulary = new Set(
    (cases.vocabulary ?? []).map((item) => normalizeText(item).toLowerCase()),
  );
  if (!Array.isArray(submissions)) {
    throw new Error("submissions file must contain an array");
  }
  const byCase = new Map();
  for (const submission of submissions) {
    if (!submission || typeof submission !== "object") {
      throw new Error("submission must be an object");
    }
    const caseId = normalizeText(submission.caseId);
    if (!caseId) throw new Error("submission caseId is required");
    if (byCase.has(caseId)) {
      throw new Error(`duplicate submission for ${caseId}`);
    }
    const findings = Array.isArray(submission.findings)
      ? submission.findings.map(normalizeFinding)
      : [];
    if (vocabulary.size) {
      for (const finding of findings) {
        if (!vocabulary.has(finding.category)) {
          throw new Error(
            `unknown category ${JSON.stringify(finding.category)} for ${caseId}`,
          );
        }
      }
    }
    byCase.set(caseId, findings);
  }
  const knownCases = new Set(cases.reviewCases.map((item) => item.id));
  for (const caseId of byCase.keys()) {
    if (!knownCases.has(caseId)) {
      throw new Error(`unknown review case ${caseId}`);
    }
  }

  const results = [];
  const totals = {
    expected: 0,
    matched: 0,
    findings: 0,
    falsePositives: 0,
    falseBlockers: 0,
    severityCorrect: 0,
    incomplete: 0,
  };
  for (const reviewCase of cases.reviewCases) {
    const findings = byCase.get(reviewCase.id) ?? [];
    const expected = reviewCase.expectedDefects ?? [];
    const matchedExpected = new Set();
    const matchedFindings = new Set();
    const unmatchedFindings = [];
    let severityCorrect = 0;
    for (let index = 0; index < findings.length; index++) {
      const finding = findings[index];
      const matchIndex = expected.findIndex(
        (defect, defectIndex) =>
          !matchedExpected.has(defectIndex) &&
          (defect.categories ?? []).includes(finding.category),
      );
      if (matchIndex === -1) {
        unmatchedFindings.push(finding);
        continue;
      }
      matchedExpected.add(matchIndex);
      matchedFindings.add(index);
      if (finding.severity === expected[matchIndex].severity) {
        severityCorrect += 1;
      }
    }
    const incomplete = findings.filter(
      (finding) => !finding.evidence || !finding.fix,
    ).length;
    const falseBlockers = unmatchedFindings.filter((finding) =>
      ["blocker", "major"].includes(finding.severity),
    ).length;
    const result = {
      caseId: reviewCase.id,
      expected: expected.length,
      matched: matchedExpected.size,
      findings: findings.length,
      missed: expected.length - matchedExpected.size,
      falsePositives: unmatchedFindings.length,
      falseBlockers,
      severityCorrect,
      incomplete,
      recall:
        expected.length === 0 ? 1 : matchedExpected.size / expected.length,
      precision:
        findings.length === 0 ? 1 : matchedFindings.size / findings.length,
      submitted: byCase.has(reviewCase.id),
    };
    results.push(result);
    totals.expected += result.expected;
    totals.matched += result.matched;
    totals.findings += result.findings;
    totals.falsePositives += result.falsePositives;
    totals.falseBlockers += result.falseBlockers;
    totals.severityCorrect += severityCorrect;
    totals.incomplete += incomplete;
  }
  const missing = cases.reviewCases
    .filter((reviewCase) => !byCase.has(reviewCase.id))
    .map((reviewCase) => reviewCase.id);
  const manualCases = (cases.designCases ?? []).map((designCase) => ({
    id: designCase.id,
    criteria: (designCase.rubric ?? []).length,
  }));
  return {
    totals: {
      ...totals,
      recall: totals.expected === 0 ? 1 : totals.matched / totals.expected,
      precision: totals.findings === 0 ? 1 : totals.matched / totals.findings,
      severityAccuracy:
        totals.matched === 0 ? 1 : totals.severityCorrect / totals.matched,
    },
    results,
    missing,
    manualCases,
  };
}

function formatMarkdown(report) {
  const percent = (value) => `${(value * 100).toFixed(1)}%`;
  const lines = [
    "# Design Review Calibration",
    "",
    `Review cases scored: ${report.results.length}`,
    `Recall: ${report.totals.matched}/${report.totals.expected} (${percent(report.totals.recall)})`,
    `Precision: ${report.totals.matched}/${report.totals.findings} (${percent(report.totals.precision)})`,
    `Severity accuracy among matched: ${report.totals.severityCorrect}/${report.totals.matched} (${percent(report.totals.severityAccuracy)})`,
    `False positives (all severities): ${report.totals.falsePositives}`,
    `False blockers (unmatched blocker/major): ${report.totals.falseBlockers}`,
    `Incomplete findings (missing evidence or fix): ${report.totals.incomplete}`,
    "",
    "## Per case",
    "",
    "| Case | Submitted | Expected | Matched | Findings | False positives | False blockers | Recall | Precision |",
    "| --- | --- | --- | --- | --- | --- | --- | --- | --- |",
    ...report.results.map(
      (item) =>
        `| ${item.caseId} | ${item.submitted ? "yes" : "missing"} | ${item.expected} | ${item.matched} | ${item.findings} | ${item.falsePositives} | ${item.falseBlockers} | ${percent(item.recall)} | ${percent(item.precision)} |`,
    ),
    "",
    ...(report.missing.length
      ? [`Missing submissions: ${report.missing.join(", ")}`, ""]
      : []),
    "## Manual design cases",
    "",
    ...(report.manualCases.length
      ? report.manualCases.map(
          (designCase) =>
            `- ${designCase.id}: evaluate ${designCase.criteria} rubric criteria independently (0-2 each)`,
        )
      : ["- None"]),
    "",
    "Automated metrics cover review cases only. Design cases require independent rubric scoring; see the calibration reference in the design-ui-ux skill.",
    "",
  ];
  return lines.join("\n");
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  try {
    const args = process.argv.slice(2).filter((arg) => arg !== "--json");
    if (args.length !== 2) {
      throw new Error(
        "Usage: node scripts/score-design-review.mjs <cases.json> <submissions.json> [--json]",
      );
    }
    const [casesPath, submissionsPath] = args;
    const cases = JSON.parse(await readFile(casesPath, "utf8"));
    const submissions = JSON.parse(await readFile(submissionsPath, "utf8"));
    const report = scoreSubmissions(cases, submissions);
    console.log(
      process.argv.includes("--json")
        ? JSON.stringify(report, null, 2)
        : formatMarkdown(report),
    );
  } catch (error) {
    console.error(`score:design-review: ${error.message}`);
    process.exitCode = 1;
  }
}
