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

## Product review

Use `npm --silent run design:score` to obtain the JSON template. Rate each dimension from 0 (absent) to 5 (excellent) and cite a task, width, theme and screenshot or test per criterion. List broken tasks, inaccessible actions, clipped essentials, missing recovery and code policy failures as blockers. Run `npm run design:score -- FILE.json`. Rate 0 for an absent capability, 1 for a broken path, 2 for partial completion needing a workaround, 3 for reliable baseline completion, 4 for strong execution under stress and 5 for exemplary execution with evidence. Leave unobserved criteria unscored and report the review as incomplete until verified. A declared blocker or a score below 3 for accessibility, usability or responsive behavior blocks approval regardless of the total. Other ratings below 3 require adjustment before approval. Identical evidence across all criteria requires review. The tool checks structure and ratings. The reviewer must verify the evidence. Numeric grades guide iteration and never replace human judgment. Keep this separate from the blind benchmark above.

Use `npm run ui:compare -- BASELINE CURRENT` after two successful audits under the same browser, fonts, data and host. Inspect every changed pair. Approve deliberate changes explicitly before replacing a baseline. Record manual keyboard and screen reader gaps separately.

## Implementation fidelity

Keep the source report and its screenshots together. Generate a separate application audit using the same browser, fonts, device scale, data and themes. For example run `npm run ui:compare -- PROPOSAL APP --pair es-CO:B es:home` to compare the Colombian Spanish B variant to the Spanish home route. Use the actual language and state IDs in each report. Without the pair option, the full audit comparison still uses matching filenames.

Each pair is aligned at the top left with no resizing. A changed pixel differs in at least one decoded channel. Extra rows or columns count as changed. Exact match for one capture is 100 × (1 − change / totalPixels). If aggregating, report the sample count, arithmetic mean across equally weighted captures and worst capture. A nonzero exit requires investigation. Check missing counterparts, browser errors and incomplete reports before interpreting differences.

A large unchanged background can dominate this number. Compare control geometry and exercise the workflow in addition to inspecting the images. Use matching scroll positions and wait for fonts, image decoding and the final state. Separate full-page entry captures from viewport captures of transitions. Report untested interactions. The visual match is independent of the design score.
