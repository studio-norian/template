import { stripVTControlCharacters } from "node:util";

// Ignore zero-warning summaries and ordinary test names.
const DIAGNOSTIC =
  /^\s*(?:(?:npm\s+)?warn(?:ing)?(?:\[[^\]]+\])?(?::|\s|$)|\[warn(?:ing)?\]|⚠|\(node:\d+\)\s*(?:\[[^\]]+\]\s*)?\w*Warning:)/i;
const SUMMARY = /^\s*(?:[1-9]\d*\s+warnings?\b|warnings?\s*:\s*[1-9]\d*\b)/i;

export function isWarningLine(line) {
  const diagnostic = stripVTControlCharacters(line);
  return DIAGNOSTIC.test(diagnostic) || SUMMARY.test(diagnostic);
}
