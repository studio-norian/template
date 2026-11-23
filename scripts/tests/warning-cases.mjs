// Shared positive/negative cases for the gate and factory-capture warning parsers.
// Both surfaces must recognize the same diagnostics so a passing `check:all` cannot
// hide warning summaries in either the aggregate runner or captured evidence.
export const warningCases = [
  "warning: manifest\n",
  "npm warn engine\n",
  "[warn] config",
  " \u26a0 next config\n",
  "(node:123) [DEP0040] DeprecationWarning: API\n",
  "\u001b[33mwarning:\u001b[0m manifest\n",
  "progress\rwarning: config\r",
  "3 warnings generated\n",
  "Warnings: 2\n",
];

export const cleanCases = [
  "Checking app\n",
  "0 warnings\n",
  "0 warnings generated\n",
  "Warnings: 0\n",
  "No warnings\n",
  "PASS (0 warnings)\n",
  "\u2714 warning counting matches the project gate markers and ignores clean summaries (1.2ms)\n",
  "warningCount: 0\n",
];
