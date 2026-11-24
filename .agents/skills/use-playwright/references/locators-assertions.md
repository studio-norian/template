# Locators, Waiting and Assertions

Sources: [locators](https://playwright.dev/docs/locators),
[auto-waiting](https://playwright.dev/docs/actionability),
[assertions](https://playwright.dev/docs/test-assertions),
[navigation](https://playwright.dev/docs/navigations).

## Select the user's contract

1. Prefer `getByRole` with an accessible name for controls and landmarks;
   `getByLabel` for inputs; text for noninteractive content.
2. Scope to a dialog, row, card or form. Use `filter({ hasText })` or `has` with a
   descendant locator when several records have identical action labels.
3. Use `getByTestId` for an explicit stable contract when semantics are insufficient.
   Do not couple tests to generated Mantine class names, XPath ancestry or DOM depth.
4. Single-target actions are strict. A multiple-match error requires disambiguation,
   not an arbitrary `first()`/`nth()` unless order itself is the intended contract.
   `or()` can also match both alternatives and violate strictness.
5. Locators resolve fresh elements at action time. Avoid retained ElementHandles
   for rerendering React trees. `locator.all()` does not wait for a dynamic list
   to finish loading; assert its expected state/count first.

## Wait for behavior

```ts
import { test, expect } from "./fixtures";

test("opens preferences", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Open settings" }).click();
  await expect(page).toHaveURL(/\/settings\/?$/);
  await expect(
    page.getByRole("radiogroup", { name: "Appearance" }),
  ).toBeVisible();
});
```

Await actions and web-first assertions. Prefer `await expect(locator).toBeVisible()`
over `expect(await locator.isVisible()).toBe(true)`: the latter samples once.
Auto-waiting checks actionability, not application hydration or data readiness.
An enabled control that loses input during hydration is an application readiness
problem; do not hide it behind a sleep.

Use `toHaveText`, `toHaveValue`, `toHaveCount`, `toBeChecked`, `toBeFocused`,
`toHaveAccessibleName` and `toHaveURL` for the actual outcome. A successful click
or absence of console errors is not sufficient proof of a completed operation.

Use `expect.poll` for an eventually consistent value outside a locator. Use
`expect(...).toPass()` for a bounded retryable assertion block only when repeating
the entire block is safe; do not repeat destructive actions. Configure its own
timeout explicitly rather than assuming the normal expect timeout applies.
Soft assertions collect independent failures; stop dependent actions when their
prerequisites failed. Preserve useful custom assertion messages.

Do not use `waitForTimeout`, generic `networkidle`, forced clicks or synthetic
DOM dispatch as readiness fixes. Use URL assertions or `waitForURL` for navigation;
register response/event waits before the action when that event is the contract.
