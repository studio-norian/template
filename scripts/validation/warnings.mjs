import { stripVTControlCharacters } from "node:util";

// Warning diagnostics recognized by the aggregate gate and factory captures.
// Keep both surfaces on this single contract so a warning summary cannot pass one
// checker while failing the other. The summary patterns require a nonzero count;
// zero-warning summaries and ordinary test names must stay clean.
const DIAGNOSTIC =
  /^\s*(?:(?:npm\s+)?warn(?:ing)?(?:\[[^\]]+\])?(?::|\s|$)|\[warn(?:ing)?\]|⚠|\(node:\d+\)\s*(?:\[[^\]]+\]\s*)?\w*Warning:)/i;
const SUMMARY = /^\s*(?:[1-9]\d*\s+warnings?\b|warnings?\s*:\s*[1-9]\d*\b)/i;

export function isWarningLine(line) {
  const diagnostic = stripVTControlCharacters(line);
  return DIAGNOSTIC.test(diagnostic) || SUMMARY.test(diagnostic);
}

export function warningCount(output) {
  return output.split(/\r?\n|\r/).filter(isWarningLine).length;
}
