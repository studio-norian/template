# Project Context

Static Next.js frontend embedded by Tauri 2. Items and preferences use localStorage.

Run `npm run hooks:install` before committing. Every commit must pass `npm run check:all`,
including Rust checks. Use Conventional Commits without scopes and split independent
changes by context. Never bypass hooks or fabricate validation receipts.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
