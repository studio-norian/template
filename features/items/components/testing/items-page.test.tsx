import { MantineProvider } from "@mantine/core";
import { storageKey } from "@/config/storage";
import { beforeEach, expect, it, vi } from "vitest";
import {
  act,
  fireEvent,
  screen,
  waitFor,
  within,
  render as mount,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { I18nextProvider } from "react-i18next";
import { render } from "@/testing/render";
import { createTestI18n } from "@/testing/i18n";
import { ItemsPage } from "../items-page";
import { useItemsStore } from "../../stores/items-store";
import { useItemsUiStore } from "../../stores/items-ui";

beforeEach(() => {
  useItemsStore.setState({ items: [] });
  useItemsUiStore.setState({ search: "", selectedItemId: null });
  localStorage.clear();
});
function setup() {
  const user = userEvent.setup();
  render(
    <I18nextProvider i18n={createTestI18n()}>
      <ItemsPage />
    </I18nextProvider>,
  );
  return user;
}

it("creates, edits, searches and deletes through the real form and store", async () => {
  const user = setup();
  await user.click(screen.getAllByRole("button", { name: "New item" })[0]);
  await user.type(screen.getByRole("textbox", { name: "Title" }), "Shopping");
  await user.type(screen.getByRole("textbox", { name: "Description" }), "Milk");
  await user.click(screen.getByRole("button", { name: "Create item" }));
  expect(
    await screen.findByRole("button", { name: /Shopping.*Milk/ }),
  ).toBeInTheDocument();
  await user.clear(screen.getByRole("textbox", { name: "Title" }));
  await user.type(screen.getByRole("textbox", { name: "Title" }), "Groceries");
  await user.click(screen.getByRole("button", { name: "Save changes" }));
  expect(
    await screen.findByRole("button", { name: /Groceries.*Milk/ }),
  ).toBeInTheDocument();
  const search = screen.getByRole("textbox", { name: "Search" });
  await user.type(search, "missing");
  expect(screen.getByText("No items match your search.")).toBeInTheDocument();
  await user.clear(search);
  await user.type(search, "MILK");
  expect(
    screen.getByRole("button", { name: /Groceries.*Milk/ }),
  ).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Delete" }));
  const dialog = await screen.findByRole("dialog", { name: "Delete item" });
  await user.click(within(dialog).getByRole("button", { name: "Delete item" }));
  expect(await screen.findByText("No items yet")).toBeInTheDocument();
  expect(
    JSON.parse(localStorage.getItem(storageKey("items"))!).state.items,
  ).toEqual([]);
});

it("announces invalid title, focuses it and supports keyboard submission", async () => {
  const user = setup();
  await user.click(screen.getAllByRole("button", { name: "New item" })[0]);
  await user.click(screen.getByRole("button", { name: "Create item" }));
  const title = screen.getByRole("textbox", { name: "Title" });
  await waitFor(() => expect(title).toHaveFocus());
  expect(title).toHaveAttribute("aria-invalid", "true");
  expect(title).toHaveAccessibleDescription("Title is required");
  expect(useItemsStore.getState().items).toEqual([]);
  await user.type(title, "Keyboard item{Enter}");
  expect(
    await screen.findByRole("button", { name: /Keyboard item/ }),
  ).toBeInTheDocument();
});

it("preserves the draft after failed storage and saves on retry", async () => {
  const user = setup();
  await user.click(screen.getAllByRole("button", { name: "New item" })[0]);
  await user.type(screen.getByRole("textbox", { name: "Title" }), "Recover me");
  const spy = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new Error("Full");
  });
  await user.click(screen.getByRole("button", { name: "Create item" }));
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "Changes could not be saved locally",
  );
  expect(screen.getByRole("textbox", { name: "Title" })).toHaveValue(
    "Recover me",
  );
  expect(useItemsStore.getState().items).toEqual([]);
  spy.mockRestore();
  await user.click(screen.getByRole("button", { name: "Create item" }));
  expect(
    await screen.findByRole("button", { name: /Recover me/ }),
  ).toBeInTheDocument();
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});

it("cancels deletion with Escape and keeps a failed deletion retryable", async () => {
  const item = useItemsStore
    .getState()
    .addItem({ title: "Keep me", description: "" });
  useItemsUiStore.getState().selectItem(item.id);
  const user = setup();
  const trigger = screen.getByRole("button", { name: "Delete" });
  await user.click(trigger);
  await screen.findByRole("dialog");
  await user.keyboard("{Escape}");
  await waitFor(() =>
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
  );
  expect(useItemsStore.getState().items).toEqual([item]);
  await user.click(trigger);
  const dialog = await screen.findByRole("dialog");
  const spy = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new Error("Full");
  });
  await user.click(within(dialog).getByRole("button", { name: "Delete item" }));
  expect(await within(dialog).findByRole("alert")).toHaveTextContent(
    "Changes could not be saved locally",
  );
  expect(useItemsStore.getState().items).toEqual([item]);
  spy.mockRestore();
  await user.click(within(dialog).getByRole("button", { name: "Delete item" }));
  expect(await screen.findByText("No items yet")).toBeInTheDocument();
});

it("clears a stale selection and discards unsaved edits on cancel", async () => {
  useItemsStore
    .getState()
    .addItem({ title: "Existing", description: "Original" });
  useItemsUiStore.getState().selectItem("missing");
  const user = setup();
  expect(useItemsUiStore.getState().selectedItemId).toBeNull();
  await user.click(screen.getByRole("button", { name: /Existing/ }));
  const title = screen.getByRole("textbox", { name: "Title" });
  await user.type(title, " draft");
  await user.click(screen.getByRole("button", { name: "Cancel" }));
  expect(useItemsUiStore.getState().selectedItemId).toBeNull();
  expect(useItemsStore.getState().items[0].title).toBe("Existing");
});

it("returns focus on dismissal and closes safely when the record disappears during confirmation", async () => {
  const row = useItemsStore
    .getState()
    .addItem({ title: "Selected", description: "" });
  useItemsUiStore.getState().selectItem(row.id);
  const user = userEvent.setup();
  mount(
    <MantineProvider>
      <I18nextProvider i18n={createTestI18n()}>
        <ItemsPage />
      </I18nextProvider>
    </MantineProvider>,
  );
  const trigger = screen.getByRole("button", { name: "Delete" });
  await user.click(trigger);
  await screen.findByRole("dialog");
  await user.keyboard("{Escape}");
  await waitFor(() =>
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
  );
  await waitFor(() => expect(trigger).toHaveFocus());
  await user.click(trigger);
  const dialog = await screen.findByRole("dialog");
  act(() => useItemsStore.getState().removeItem(row.id));
  await user.click(within(dialog).getByRole("button", { name: "Delete item" }));
  await waitFor(() =>
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
  );
  expect(screen.getByText("No items yet")).toBeInTheDocument();
});
it("rejects descriptions over the storage limit without losing the draft", async () => {
  const user = setup();
  await user.click(screen.getAllByRole("button", { name: "New item" })[0]);
  await user.type(screen.getByRole("textbox", { name: "Title" }), "Title");
  const field = screen.getByRole("textbox", { name: "Description" });
  fireEvent.change(field, { target: { value: "x".repeat(2001) } });
  await user.click(screen.getByRole("button", { name: "Create item" }));
  await waitFor(() => expect(field).toHaveAttribute("aria-invalid", "true"));
  expect(field).toHaveValue("x".repeat(2001));
  expect(useItemsStore.getState().items).toEqual([]);
});
