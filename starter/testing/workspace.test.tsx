import { expect, test, vi } from "vitest";
import { render as mount, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { render } from "@/testing/render";
import { renderToStaticMarkup } from "react-dom/server";
import { messages } from "@/lib/i18n";
import { AppProviders } from "@/providers/app-providers";
import Root from "@/app/layout";
import Workspace from "@/app/(workspace)/layout";
import { HomeView as Home } from "@/features/home/public";
import Items from "@/app/(workspace)/items/page";
import Settings from "@/app/(workspace)/settings/page";
import Missing from "@/app/not-found";
import Loading from "@/app/loading";
import Failed from "@/app/(workspace)/error";
import GlobalError from "@/app/global-error";
import { LoadingState } from "@/components/shared/loading-state";
import {
  ActionMenu,
  AdaptiveSplitView,
  Breadcrumbs,
  ContentGrid,
  DataList,
  DataTable,
  FilterBar,
  FormActions,
  FormSection,
  InlineFeedback,
  NoResults,
  Panel,
  ProgressState,
  SearchField,
  StatusBadge,
  Toolbar,
} from "@/components/shared/patterns";
vi.mock("next/navigation", () => ({ usePathname: () => "/settings/general" }));
test("the static document boots with localized content and a recovery link", () => {
  expect(renderToStaticMarkup(<Root>Example body</Root>)).toContain(
    "Example body",
  );
  expect(
    renderToStaticMarkup(
      <GlobalError error={new Error("sample")} reset={vi.fn()} />,
    ),
  ).toContain('href="/"');
});
test("navigation, theme and language changes remain accessible", async () => {
  const user = userEvent.setup();
  mount(
    <AppProviders>
      <Workspace>
        <Home />
      </Workspace>
    </AppProviders>,
  );
  expect(screen.getByRole("link", { name: "Settings" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  expect(
    screen.getByRole("heading", { name: messages.home.title }),
  ).toBeVisible();
  const toggle = screen.getByRole("button", { name: "Toggle navigation" });
  const mobile = screen.getByLabelText(messages.nav.openNavigation);
  fireEvent.click(mobile);
  expect(mobile).toHaveAttribute("aria-expanded", "true");
  fireEvent.click(mobile);
  await user.click(toggle);
  expect(toggle).toHaveAttribute("aria-expanded", "false");
  await user.click(
    screen.getByRole("button", { name: messages.common.switchToDark }),
  );
  expect(
    await screen.findByRole("button", { name: messages.common.switchToLight }),
  ).toBeVisible();
  await user.click(
    screen.getByRole("button", { name: messages.common.switchToLight }),
  );
  await user.click(
    screen.getByRole("button", { name: messages.settings.language.title }),
  );
  await user.click(await screen.findByText(messages.settings.language.spanish));
  expect(
    await screen.findByRole("link", { name: "Configuración" }),
  ).toBeInTheDocument();
});
test("loading, retry and safe return from a missing page", () => {
  const reset = vi.fn(),
    err = new Error("load"),
    log = vi.spyOn(console, "error").mockImplementation(() => {});
  const view = render(<Loading />);
  expect(screen.getByRole("status")).toHaveAttribute("aria-live", "polite");
  view.rerender(<Failed error={err} reset={reset} />);
  expect(log).toHaveBeenCalledWith(err);
  fireEvent.click(screen.getByRole("button"));
  expect(reset).toHaveBeenCalledOnce();
  view.rerender(<Missing />);
  expect(screen.getByRole("link")).toHaveAttribute("href", "/");
  view.rerender(<LoadingState label="Reopening" />);
  expect(screen.getByText("Reopening")).toBeVisible();
});
test("item and preference routes mount their main headings", () => {
  const view = render(<Items />);
  expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
  view.rerender(<Settings />);
  expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
});
test("filter recovery and action menu forward user choices", async () => {
  const onChange = vi.fn(),
    reset = vi.fn(),
    run = vi.fn(),
    user = userEvent.setup();
  render(
    <Panel>
      <ContentGrid>
        <Toolbar label="Results">
          <FilterBar label="Filter">
            <SearchField label="Name" query="" onChange={onChange} />
          </FilterBar>
        </Toolbar>
        <NoResults message="Empty" resetLabel="Reset" onReset={reset} />
        <ActionMenu label="Actions" actions={[{ label: "Archive", run }]} />
        <FormSection legend="Review">
          <InlineFeedback error>Invalid</InlineFeedback>
          <ProgressState label="Saving" value={25} />
          <FormActions>
            <StatusBadge tone="positive">Late</StatusBadge>
          </FormActions>
        </FormSection>
      </ContentGrid>
    </Panel>,
  );
  fireEvent.change(screen.getByLabelText("Name"), {
    target: { value: "Sample" },
  });
  expect(onChange).toHaveBeenCalledWith("Sample");
  await user.click(screen.getByText("Reset"));
  expect(reset).toHaveBeenCalledOnce();
  expect(screen.getByRole("alert")).toHaveTextContent("Invalid");
  await user.click(screen.getByRole("button", { name: "Actions" }));
  await user.click(await screen.findByText("Archive"));
  expect(run).toHaveBeenCalledOnce();
});
test("structured views expose headers, records and navigation", () => {
  render(
    <>
      <Breadcrumbs
        label="Path"
        links={[
          { title: "First", href: "/" },
          { title: "Second", href: "/items" },
        ]}
      />
      <DataList items={[{ id: "one", content: "Result" }]} />
      <DataTable
        caption="Orders"
        columns={["ID"]}
        rows={[{ id: "order", cells: ["A1"] }]}
      />
    </>,
  );
  expect(screen.getByText("First")).toHaveAttribute("href", "/");
  expect(screen.getByRole("cell")).toHaveTextContent("A1");
  expect(screen.getByText("Result")).toBeVisible();
});
test("split view restores focus after a detail closes", () => {
  const back = vi.fn();
  const split = (active: boolean) => (
    <AdaptiveSplitView
      active={active}
      list={<button type="button">Select</button>}
      back="Return"
      onBack={back}
    >
      <input aria-label="Details" />
    </AdaptiveSplitView>
  );
  const view = render(split(false));
  fireEvent.click(screen.getByText("Select"));
  view.rerender(split(true));
  fireEvent.click(screen.getByText("Return"));
  expect(back).toHaveBeenCalledOnce();
  view.rerender(split(false));
  expect(screen.getByText("Select")).toHaveFocus();
});
