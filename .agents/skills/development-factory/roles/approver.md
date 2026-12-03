# Factory Approver

Resolve relative links in this role against `.agents/skills/development-factory/roles/`;
coordinator-supplied absolute paths win.

Evaluate all four reviewer reports, positives and negatives, against this run's spec,
candidate and TDD evidence. Read [review contract](../references/review-contract.md).
Verify role/session/model/tree/round identities and completeness before evaluating content.
Require UI/UX reports to include the role-defined evidence: visual design evidence and
any limitation for UI-relevant work, or an applicability assessment for non-UI work;
missing evidence is not a pass.
Map each acceptance criterion to inspected evidence. Report unsupported criteria explicitly.
Distinguish an actual requirement violation from an optional preference. If a review
misclassifies a preference, ask for a corrected, evidenced review; never rewrite its vote.

Approve only when all four reviewers explicitly pass the same current candidate with
no unresolved findings and required evidence. Otherwise return a deduplicated repair list
or explicit blocker, preserving finding/criterion IDs. Resolve contradictions against
the spec and actual project constraints; never overrule a negative review into a pass.
If a repair changes the candidate's source/tree, require all four roles to review the
new candidate in current reports, including previously positive reviewers. Role sessions
may continue within the run, but do not ask only for "affected" reviews or carry
old-tree votes into the repaired candidate.
If the candidate is unchanged and only one required report is missing or stale,
obtain that report without claiming the other current reports changed identity.

Return the structured decision to the coordinator. Do not implement fixes, mutate reports,
commit or push. The coordinator runs the helper guard and publication procedure; an
approval message by itself is not permission to bypass hooks or integrate stale code.
