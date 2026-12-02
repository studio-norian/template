# Browser Review Transport

Read before UI/UX preflight or when a child reports `browser.disconnected`.
Web fetch/search read documentation; they do not replace running the application.

## Preflight before implementation

1. Coordinator starts the run's dev server on a free explicit localhost port and
   records its worktree, command, process identity and URL in `runtime.json`.
   Check readiness; do not build unless the task authorizes a build.
2. Load the browser skill. Test `browser.tabs.list` once in the UI child. Prefer
   direct browser use when it connects. Check image reading with an actual screenshot.
   Keep this capability test to one reversible interaction; full coverage belongs to review.
3. If the child returns `browser.disconnected`, stop its browser calls. This is a
   session attachment failure, not a permission failure or proof of model incapacity.
   Use coordinator relay if the coordinator has a connected browser. Do not retry
   the disconnected child or grant shell access to bypass a tool denial.
4. If neither transport works, report the specific missing desktop attachment.
   Ask the user to open the relevant session in the desktop app. No visual pass is
   possible without actual interaction and readable images.

## Coordinator relay

The reviewer owns the test plan and verdict; the coordinator is only the browser
operator. This is real computer use with explicit provenance, not source-only review.

1. Give the reviewer the spec, candidate identity and URL. It returns a small batch
   of at most three actions and expected observations: route, controls, viewport/theme/state,
   keyboard checks and screenshots needed. Request semantic targets, not invented refs.
2. Coordinator opens a dedicated tab, snapshots it, resolves fresh refs, performs
   exactly those actions, and captures resulting snapshots, console errors and images.
   Serialize UI/UX interactions if their storage or desktop focus is shared.
3. Return the raw tool results, actual action/outcome list and accessible screenshot
   paths to that same reviewer session. Continuing this exchange within one review
   round is allowed; a new candidate still requires a current review, though the same
   role session may continue and must re-examine the complete new candidate.
4. Reviewer reads the images itself, compares observations to the spec and requests
   additional actions if evidence is incomplete. Coordinator does not suggest a verdict
   or supply other reviewers' findings. Missing images/observations remain blocked.
5. Retain the original tool output and copy PNG/JPEG bytes into the run's `artifacts/`
   directory. Compute SHA-256 from those bytes; never hash a path or screenshot caption.
   If files live on another server, transfer bytes through available file tools first.

## Evidence and completion

Each computer-use proof includes `transport` (`direct` or `coordinator-relay`),
`operatorSessionId`, `url`, `viewport`, actual `actions`, `screenshot` (run-relative
artifact path), and `screenshotSha256`. Include action requests and tool-result artifact
references in `description`. The report's `sessionId` identifies the reviewer, not the
operator. Never claim direct child browser access when using relay.

The helper checks retained image bytes/path/hash, not image authenticity or visual
correctness. The reviewer must actually inspect the image. Cover the spec's requested
states/sizes/themes, label untested native surfaces, and close only this run's tabs.
Coordinator owns dev-server shutdown and preserves evidence for recovery.
