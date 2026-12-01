# Product Documentation

This directory holds durable product and domain knowledge for this app. Use it for
concepts, user-facing behavior, requirements, policies, workflows and reference
material that helps people understand or operate the product.

Do not use this directory for implementation status, verification evidence, commands,
dependency versions or current gaps. Those belong in `.agents/state/`.

Read only the page needed for the current task. Every page is Markdown and must be
listed with a concrete read condition in the `Product Docs Index` in `AGENTS.md`.

## Writing a page

- Give the file a descriptive name that states its product or domain topic.
- Explain the rule or behavior and its scope; avoid implementation history.
- Link to the relevant `.agents/state/` page when current implementation evidence is
  needed instead of duplicating it.
- Update or replace the page when the product knowledge changes. Do not keep a
  chronological log here.
