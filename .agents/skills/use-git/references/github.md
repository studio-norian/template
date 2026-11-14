# GitHub Workflows

Source: [Pro Git, chapter 6](https://git-scm.com/book/en/v2/GitHub-Account-Setup-and-Configuration).

Git is the version-control system; GitHub adds hosting, review, issues, permissions,
organizations, and APIs. The book's UI and authentication examples are historical:
verify current behavior at https://docs.github.com before configuring integrations.

## Accounts and access

Use the intended existing account and repository permissions. SSH public keys,
HTTPS credentials, verified emails, and signing identities have different roles.
Never place access tokens/private keys in a repository or report them in logs.
An authenticated account is not necessarily authorized to write a particular repo.

## Fork and pull request flow

1. Identify canonical repository, target/base branch, and contributor fork.
2. Create a focused topic from the appropriate base and prepare the requested change.
3. Verify local changes; publish the topic only when push is explicitly requested.
4. Create the requested PR with correct base/head repositories and branches, a clear
   summary, rationale, test results, and linked issues where appropriate.
5. Respond to review and update the branch using the repository's policy. Rewriting
   a published topic requires coordination; do not use it to erase discussion.
6. Confirm checks, reviews, and merge policy before an explicitly requested merge.

Opening, commenting on, closing, or merging a PR is an external action separate
from local inspection. A PR merge can create commits and change the canonical
branch; it must not bypass the project's commit/publication intent requirements.

## Review and maintenance

Inspect diff, base/head, conversation, checks, and conflicts. Repository UI may offer
merge-commit, squash, or rebase methods with different resulting histories. Branch
protection and required checks can prohibit an otherwise valid local integration.
Do not change protections or bypass checks to make a merge succeed.

The book covers repository creation, collaborators, mentions/notifications,
README/CONTRIBUTING files, and project administration. Preserve the project's current
documentation layout rather than generating new conventional files automatically.
Transfers, visibility changes, collaborator access, and deletion have effects beyond Git.

## Organizations

Organization ownership, team membership, repository permissions, and audit logs
are distinct from commit authorship. Confirm which organization owns the repository
and the specific role needed; do not grant broad privileges to solve a narrow task.
Consult the audit log for administrative history when authorized to access it.

## APIs and webhooks

The book introduces REST requests, issue comments, status updates, webhooks, and
Octokit. Use current API documentation, supported authentication, pagination, and
rate-limit handling; do not replay obsolete Services integrations or legacy token
examples as production configuration.

For a webhook: choose the relevant events, configure the destination and secret,
verify request signatures, handle retries/idempotency, and inspect delivery results.
For an API mutation: verify repository identity, payload, and response. Avoid
publishing duplicate comments or status events on retries. Neither webhooks nor
GitHub CLI/SDK dependencies are assumed installed by this skill.
