# Design Review Calibration

Protocol for measuring UI/UX review and design quality. Use it when a model,
`design-ui-ux`, `how-design`, `docs/ui-patterns.md`, `docs/content-and-ux.md`,
`styles/theme.ts` or the design-system lint rules change, and periodically for
regression tracking.

## Benchmark assets

- [cases.json](../benchmarks/cases.json) owns the controlled vocabulary, six
  rendered review cases with seeded defects and non-issues, and two design-from-
  zero cases with independent rubrics.
- `benchmarks/fixtures/*.html` are rendered review fixtures. Treat fixture source
  and `cases.json` expected defects as hidden ground truth until after a
  submission is scored; give the reviewer only the prompt, viewport and rendered
  screen.

## Review protocol

1. Render each review fixture in a browser at the viewport recorded in
   `cases.json` without reading its HTML or expected defects. Inspect only the
   rendered screen and interactions (for example `invisible-focus` requires
   pressing Tab, and `narrow-overflow` is judged at 390px).
2. Produce one submission per case using the controlled vocabulary:

   ```json
   {
     "caseId": "invisible-focus",
     "findings": [
       {
         "category": "focus-visibility",
         "severity": "blocker",
         "evidence": "Tab focus on links and buttons has no visible indicator",
         "fix": "Restore a visible focus-visible ring on links and buttons"
       }
     ]
   }
   ```

   Every finding needs a concrete observed evidence string and a minimal fix.
   Use the audit severity definitions from `how-design`; do not inflate nits
   into blockers or report intentional non-issues.
3. Save submissions in an ignored path such as
   `.ui-audit/calibration/submissions.json` and score them:

   ```sh
   npm run score:design-review -- \
     .agents/skills/design-ui-ux/benchmarks/cases.json \
     .ui-audit/calibration/submissions.json
   ```

   The scorer reports recall, precision, severity accuracy, false positives,
   false blockers and incomplete findings per case and overall. Design cases are
   listed for manual scoring only.

## Design-case protocol

- Give the designer only the `prompt` from a design case. Do not reveal the
  rubric.
- Have an independent reviewer score every rubric criterion from 0 (missing), 1
  (partial) or 2 (met), with evidence from the deliverable and browser checks.
- Report per-criterion scores and the average; a design case passes calibration
  when the average is at least 1.5/2 and no criterion scores 0.

## Calibration targets

Use these as regression targets, not as substitutes for runtime verification:

- Review recall ≥ 85%, precision ≥ 75%, severity accuracy ≥ 80%.
- Zero false blockers on non-issues and zero incomplete findings.
- Both design cases meet the manual rubric threshold.

Record the date, model/configuration and scores in the team's calibration record
(do not commit model session logs). Re-run after any relevant skill, rule, token
or component-library change and when changing models.
