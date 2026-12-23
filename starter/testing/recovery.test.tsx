import {
  act,
  fireEvent,
  render as mount,
  screen,
  waitFor,
} from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { useMantineColorScheme } from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { afterEach, expect, test, vi } from "vitest";
import { render } from "@/testing/render";
import { AppProviders } from "@/providers/app-providers";
import { useFirebase } from "@/providers/firebase-provider";
import {
  PageSection,
  ConfirmAction,
  StatusBadge,
  AdaptiveSplitView,
} from "@/components/shared/patterns";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import GlobalError from "@/app/global-error";
import Home from "@/app/(workspace)/page";
import Settings from "@/app/(workspace)/settings/page";
import { PushSettings } from "@/features/settings/components/push-settings";
import { WorkspaceShell } from "@/starter/tour";
import { themeKey } from "@/config/storage";
import { showToast } from "@/lib/notifications";
import { i18n } from "@/lib/i18n";
import { usePreferencesStore } from "@/stores/preferences";
vi.mock("next/navigation", () => ({ usePathname: () => "/" }));
afterEach(() => vi.unstubAllGlobals());
test("root failures log once and offer retry without providers", () => {
  const doc = document.implementation.createHTMLDocument();
  const err = Error("boot"),
    log = vi.spyOn(console, "error").mockImplementation(() => {}),
    reset = vi.fn();
  const view = mount(<GlobalError error={err} reset={reset} />, {
    container: doc,
  });
  expect(log).toHaveBeenCalledWith(err);
  act(() => view.getByRole("button", { hidden: true }).click());
  expect(reset).toHaveBeenCalledOnce();
});
test("static entry points render before browser hydration with push disabled", () => {
  const html = renderToStaticMarkup(
    <AppProviders>
      <WorkspaceShell>
        <Home />
      </WorkspaceShell>
      <Settings />
      <PushSettings />
    </AppProviders>,
  );
  expect(html).toContain("Studio Norian");
  expect(html).not.toContain("settings.push");
});
test("a missing Firebase context fails explicitly", () => {
  function Missing() {
    useFirebase();
    return null;
  }
  expect(() => mount(<Missing />)).toThrow(/inside FirebaseProvider/);
});
test("optional headings and confirmations work without secondary copy", () => {
  const confirm = vi.fn();
  render(
    <PageSection title="Review">
      <PageHeader title="Draft" />
      <StatusBadge tone="negative">Rejected</StatusBadge>
      <EmptyState title="Empty" icon={null} />
      <ConfirmAction
        title="Confirm"
        opened
        onClose={vi.fn()}
        confirmLabel="Discard"
        cancelLabel="Keep"
        confirm={confirm}
      >
        Discard this draft?
      </ConfirmAction>
    </PageSection>,
  );
  fireEvent.click(screen.getByText("Discard"));
  expect(confirm).toHaveBeenCalledOnce();
  expect(screen.getByText("Rejected")).toBeVisible();
});
test("the split view restores the selected row after keyboard editing", () => {
  vi.spyOn(HTMLElement.prototype, "getClientRects").mockReturnValue([
    new DOMRect(),
  ] as unknown as DOMRectList);
  const pane = (active: boolean) => (
    <AdaptiveSplitView
      list={<button type="button">Row</button>}
      active={active}
      back="Back"
      onBack={vi.fn()}
    >
      <input aria-label="Draft" />
    </AdaptiveSplitView>
  );
  const view = render(pane(false));
  const row = screen.getByText("Row");
  row.focus();
  fireEvent.click(row);
  view.rerender(pane(true));
  expect(screen.getByLabelText("Draft")).toHaveFocus();
  view.rerender(pane(false));
  expect(row).toHaveFocus();
});
test("the application clears persisted appearance and tolerates rejected language changes", async () => {
  const change = vi
    .spyOn(i18n, "changeLanguage")
    .mockRejectedValue(Error("offline"));
  usePreferencesStore.setState({ language: "es" });
  localStorage.setItem(themeKey, "dark");
  function Reset() {
    const { clearColorScheme } = useMantineColorScheme();
    return (
      <button type="button" onClick={clearColorScheme}>
        Reset
      </button>
    );
  }
  mount(
    <AppProviders>
      <Reset />
    </AppProviders>,
  );
  fireEvent.click(screen.getByText("Reset"));
  expect(localStorage.getItem(themeKey)).toBeNull();
  await waitFor(() => expect(change).toHaveBeenCalledWith("es"));
  act(() => usePreferencesStore.setState({ language: "en" }));
});
test("untitled error notifications are announced as alerts", () => {
  const show = vi.spyOn(notifications, "show").mockReturnValue("id");
  showToast({ tone: "error", messageKey: "error.description" });
  expect(show).toHaveBeenCalledWith(
    expect.objectContaining({ role: "alert", title: undefined }),
  );
});
