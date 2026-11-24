# Accessibility and Visual Verification

Sources: [accessibility testing](https://playwright.dev/docs/accessibility-testing),
[visual comparisons](https://playwright.dev/docs/test-snapshots),
[ARIA snapshots](https://playwright.dev/docs/aria-snapshots).

## Functional accessibility

Use semantic locators to test accessible names and roles, but do not mistake a
role locator for a complete accessibility audit. Exercise keyboard navigation,
visible focus, invalid-field focus, modal trapping/dismissal/focus return and
expanded/current/checked states. Inspect heading hierarchy and live feedback.

Check both themes, a narrow viewport, enlarged text and reduced motion when relevant.
Overflow assertions alone do not prove readability: inspect screenshots for clipped
labels, overlapping controls and unreachable content. Test zoom/text enlargement
deliberately and describe the technique; changing CSS font-size is not browser zoom.

## axe integration when available

The official guide uses the separate `@axe-core/playwright` package. It is not
bundled with Playwright and is not installed by this skill. If approved/installed:

```ts
import AxeBuilder from "@axe-core/playwright";

const results = await new AxeBuilder({ page }).analyze();
await testInfo.attach("accessibility", {
  body: JSON.stringify(results, null, 2),
  contentType: "application/json",
});
expect(results.violations).toEqual([]);
```

Run after the target UI state is visible, including open dialogs/errors where
relevant. `include` and WCAG tags narrow coverage; disclose those boundaries.
Known exclusions must be precise and justified, not blanket rule disabling or
snapshotting every violation to green. Automated scans cannot replace manual
screen-reader assessment or inclusive user testing. Lighthouse is separate tooling,
not a Playwright API and not provided by this skill.

## ARIA and screenshot baselines

Use `toMatchAriaSnapshot` for meaningful structural contracts; scope to stable
regions, review names/levels/states and avoid huge snapshots of incidental content.
Use ordinary assertions for narrow outcomes instead of snapshotting entire pages.

Use `await expect(page).toHaveScreenshot("settings-light.png")` for regression
comparison, or locator screenshots for focused regions. Screenshot assertions wait
for stable consecutive captures; a plain `page.screenshot()` only records evidence.
Existing reflow attachments in this repository are not baseline comparisons.

Control browser/OS/font versions, viewport, theme, data and time. Keep separate
baselines where projects/platforms render differently. Animation disabling and
masking are tools for nondeterminism, not ways to conceal the component under test.
The first missing baseline can write an actual image and still fail the test.
Inspect expected/actual/diff before an intentional `--update-snapshots` run.
Review changed files afterward; never autoaccept baselines or increase thresholds
without checking the visual regression.
