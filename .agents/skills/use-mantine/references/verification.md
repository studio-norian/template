# Verification and Troubleshooting

Sources: [Jest](upstream/guides-jest.md), [Vitest](upstream/guides-vitest.md),
[browser support](upstream/browser-support.md), and component-specific accessibility
sections in [catalog](catalog.md).

## Project checks

For application work follow project verification rules. Use existing typecheck/build
commands after relevant code/config/dependency changes. This starter does not have a
test runner configured; don't install one for documentation or low-impact styling.
Documentation-only skill edits use `npm run check:agents` and resource review.
Also run `node .agents/skills/use-mantine/scripts/check-references.mjs` to verify the
library/UI snapshot integrity, source completeness and selective indexes. This audit
is read-only and offline; see [sources](sources.md) for exactly what it establishes.

For meaningful UI tests wrap with MantineProvider (documented test environment/settings
where appropriate) and actual relevant extension providers. Mock missing matchMedia,
ResizeObserver, scroll and other browser APIs only as needed. DOM emulation does not
validate layout measurements, real focus behavior in every browser or native APIs.
Use accessible queries and await user interactions; query portals from the document.

## Behavior matrix

- First render and hydration without provider/client-boundary errors.
- Theme changes, reload and initial color-scheme flash behavior.
- Narrow/short desktop window, zoom, long text and localized/RTL content where relevant.
- Keyboard entry/traversal/activation/dismissal and focus return.
- Form valid/invalid/empty/intermediate values, reset, conditional fields and list reorder.
- Async failure/retry, duplicate submits, stale results and record switches.
- Loading/empty/error/success states with understandable persistent feedback.
- Popovers/selects inside modal/drawer, scrolling, clipping and stacking.
- Extension data shape, missing assets/languages, empty/large datasets and resize.
- Actual Tauri startup, file/clipboard/fullscreen/native persistence when touched.

Use visual inspection for alignment/contrast/overflow and interaction tests for
behavior. Automated accessibility checks supplement keyboard/screen-reader review;
using Mantine does not automatically make every composition accessible.

## Diagnosis

| Symptom | Check |
| --- | --- |
| Missing provider error | Root placement, duplicated Mantine versions, separately bundled contexts. |
| Unstyled/broken extension | Its CSS import, core-before-extension order and actual installed package. |
| Custom style ignored | Correct selector, inline specificity, layer order, state attributes and component vars. |
| Old prop/export fails | Exact installed version and migration guide; generated source metadata can be wrong. |
| Hydration warning | Storage/media/random initial markup, scheme script defaults, browser globals and function boundaries. |
| Input cannot clear | Value/null/empty contract and immediate coercion. |
| Form never shows changed conditional section | RHF: useWatch subscription; Mantine Form examples: useWatchValue instead of a getValues snapshot. |
| Programmatic form value not displayed | RHF: reset/setValue/Controller wiring; Mantine Form examples: form.key(path), defaults or overwritten binding. |
| Error stays on wrong list row | Index-only keys, reorder helpers and mismatched dotted field paths. |
| Modal/select closes on option click | Nested portal/outside-click handling and competing overlays. |
| Tooltip/popover missing position | Invalid target child/ref, hidden target or zero measurements. |
| Chart/scheduler empty | Missing dimensions, invalid data keys, hidden parent, missing CSS/container-query support. |
| Overlay blocks mouse but not keyboard | Underlying controls still focusable; implement actual disabled/blocking behavior. |
| Copy/drop/fullscreen works only in browser | WebView support, protocol/context, Tauri integration and actual permissions/config. |
| Rerender/performance spike | Broad controlled state, repeated responsive style tags, huge DOM/data or unnecessary extension loading. |

Report exactly what ran and which runtime was used. Type checking doesn't prove
accessibility or data validity; downloaded source examples haven't been executed by
this skill's authoring checks.

## Representative review scenarios

Use [recipes](recipes.md) for concrete expected behavior. A reference-only review
should establish that the needed source/API/state decisions are present; it cannot
mark their runtime outcomes as passing without implementing/exercising them.

| Scenario | Required reasoning / expected outcome when implemented |
| --- | --- |
| Conditional project form | Use RHF useWatch; visibility reacts and reset updates the intended draft baseline. Mantine Form's keyed remount is a different API. |
| Save with normalization/failure | Separate schema validation from output transform; keep failed draft and update accepted reset baseline only on success. |
| Non-string selection | Confirm installed generic API; preserve 0/false, use null for clear, avoid mixed stringified IDs. |
| Existing RHF form | One owner; correct value/checked/onBlur/ref adapters, no @mantine/form duplicate state. |
| Select inside edit modal | Ref target/portals, keyboard selection, close policy and focus return remain correct. |
| Gallery navbar/table | Include cross-pattern helper source/CSS, real routes/row IDs and filter-selection semantics. |
| Blog TOC | Real deterministic headings, correct scroll host, focus/link behavior and static route compatibility. |
| Native file operation | Browser File versus path distinction, actual native bridge, failure/retry and WebView verification. |

Review an unrelated Rust-only task as a negative trigger example; Mantine references
should not be loaded merely because this skill is important to UI work.
