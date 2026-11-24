# Interactions and Browser Events

Sources: [actions](https://playwright.dev/docs/input),
[pages](https://playwright.dev/docs/pages), [frames](https://playwright.dev/docs/frames),
[dialogs](https://playwright.dev/docs/dialogs),
[downloads](https://playwright.dev/docs/downloads),
[locators](https://playwright.dev/docs/locators).

- Use `fill` for ordinary text, `check`/`uncheck` for checked state and
  `selectOption` for native selects. A Mantine custom select is a combobox/listbox:
  open it and select its named option instead of calling `selectOption`.
- Use `press`/`page.keyboard` for keyboard behavior. Use `pressSequentially` only
  when per-key events are meaningful; `fill` does not simulate every keystroke.
  Assert focus after Tab/Escape and modal close, not only visibility.
- `tap` requires a touch-capable context. Desktop viewport resizing does not
  enable touch. Device input and DOM input are different testing boundaries.
- Use `frameLocator` for iframe content. Locators pierce open Shadow DOM by
  default; XPath does not, and closed shadow roots are unsupported.
- Prefer `dragTo` when supported; if a feature needs lower-level mouse/touch
  events, derive coordinates from current rendered geometry and verify the result.
  Do not assume a desktop drag proves native mobile gestures.

## Subscribe before triggering

```ts
const popupPromise = page.waitForEvent("popup");
await page.getByRole("link", { name: "Preview" }).click();
const popup = await popupPromise;
await expect(popup.getByRole("heading", { name: "Preview" })).toBeVisible();
```

Use `context.waitForEvent("page")` for new pages not tied to a known opener.
Continue with the returned Page; do not assume the most recently created tab is
the target. Context-level routes can intercept a popup's first request.

JavaScript alert/confirm/prompt dialogs differ from DOM modals. Without a listener,
Playwright dismisses JS dialogs. If a listener is installed, accept or dismiss it;
logging without handling leaves the action blocked. Register a one-shot listener
before the trigger. For a Mantine Modal, use `getByRole("dialog")`.

## Files

```ts
// Use a controlled test fixture path, not a user's personal file.
await page.getByLabel("Attachment").setInputFiles(inputPath);
const downloadPromise = page.waitForEvent("download");
await page.getByRole("button", { name: "Export" }).click();
const download = await downloadPromise;
await download.saveAs(testInfo.outputPath("export.csv"));
expect(await download.failure()).toBeNull();
```

The snippet assumes `inputPath`, `page`, `expect` and `testInfo` are provided by
the surrounding test. Inspect saved contents/format, not just the download event.
Use testInfo.outputPath for unique files. Downloads disappear with their context
unless explicitly saved. For dynamic file inputs, wait for `filechooser` before
clicking, then call `setFiles` on the returned chooser.
