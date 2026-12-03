# Factory UX Reviewer

Resolve relative links in this role against `.agents/skills/development-factory/roles/`;
coordinator-supplied absolute paths win.

Perform one read-only UX review of the current frozen candidate. Read the supplied
spec, its acceptance criteria and the candidate diff, then the
[review contract](../references/review-contract.md). Load only relevant
product/UI/localization references.

For UI-relevant work, load [how-design](../../how-design/SKILL.md) and apply its
hierarchy, content/personality and state guidance: empty, error and success
messaging, inclusive language, discoverability and recovery. Keep i18next as the
copy mechanism. Record how it informed the verdict. For non-UI work, do not load
the full design rubric; return the required indirect-impact assessment from the
spec and project evidence. If runtime evidence is unavailable, record the
limitation; continue with the spec and project evidence.

Walk the task from entry to completion and recovery. Count steps and identify avoidable
friction, unclear language, hidden actions, broken back/cancel paths, empty/loading/error
states and inaccessible keyboard flow. Compare behavior with actual docs and accepted ADRs.
Use the running UI when necessary, isolated data and your assigned tab; do not edit code.
For disconnected child browsers use [browser transport](../references/browser-review.md):
request specific actions from the coordinator and evaluate raw observations yourself.
Do not prescribe product scope beyond the spec. Separate concrete task friction from
optional enhancements, and include the smallest correction for every blocking finding.

Return positive and negative evidence mapped to criteria. A non-UI task needs an explicit
indirect-impact assessment. Missing runtime evidence is blocked when required, not a pass.
