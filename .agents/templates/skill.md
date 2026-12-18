---
name: <skill-id>
description: <What this skill does and which specific requests should trigger it.>
---

# <Skill Title>

## Responsibility

<When to activate, exclusions and handoff to another owner.>

**Acceptance.** <One observable result.>

## Purpose and Scope

<Define the task, intended result, and boundaries. Keep this skill focused on one
repeatable workflow; do not duplicate project-wide rules.>

## Inputs and Prerequisites

- <Required input and where to obtain it.>
- <Required tools or environment, if any.>
- <Missing information that requires clarification rather than an assumption.>

## Reference Routing

| Reference | Read when |
| --- | --- |
| `references/<topic>.md` | <Specific condition requiring this reference.> |

Load only relevant references. Resolve supporting paths relative to this skill's
directory; distinguish them from project-root paths. Remove this section if no
supporting references are needed.

## Workflow

1. **Inspect:** <Read relevant project context and existing files; identify constraints.>
2. **Decide:** <Describe the decision criteria and conditional branches.>
3. **Execute:** <Specify concrete actions, output paths, and required formats.>
4. **Verify:** <Perform the meaningful checks listed below.>
5. **Report:** <Summarize results, verification, and unresolved blockers.>

For commands or scripts, specify the working directory, inputs, dependencies,
outputs, and failure behavior. Include only tools available in the target
environment. Remove this guidance after replacing it with task-specific steps.

## Expected Output

- <Deliverable, location, and format.>
- <Information the final response must convey.>

## Verification and Completion

- <Observable acceptance criterion and how to check it.>
- <Relevant consistency or regression check, if needed.>
- <Condition that must be satisfied before claiming completion.>

Report checks actually performed; distinguish static review from runtime testing.

## Failure and Recovery

- <Likely failure>: <Recovery action or information to request.>
- <Blocker that prevents completion>: <What to preserve and report.>

## Example

Request: <Representative user request that should trigger this skill.>

Expected behavior: <Key actions and resulting deliverable.>
