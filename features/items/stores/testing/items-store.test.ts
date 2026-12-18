import { storageKey } from "@/config/storage";
import { beforeEach, expect, it, vi } from "vitest";
import { useItemsStore as store } from "../items-store";

beforeEach(() => {
  store.setState({ items: [] });
  localStorage.clear();
});

it("persists normalized CRUD and restores records on rehydration", async () => {
  const first = store
    .getState()
    .addItem({ title: "  First  ", description: " Details " });
  const second = store.getState().addItem({ title: "Second", description: "" });
  expect(first.title).toBe("First");
  expect(second.id).not.toBe(first.id);
  store
    .getState()
    .updateItem(first.id, { title: "Updated", description: "New" });
  store.getState().removeItem(second.id);
  const saved = localStorage.getItem(storageKey("items"))!;
  store.setState({ items: [] });
  localStorage.setItem(storageKey("items"), saved);
  await store.persist.rehydrate();
  expect(store.getState().items).toEqual([
    { id: first.id, title: "Updated", description: "New" },
  ]);
  store.getState().clearItems();
  expect(
    JSON.parse(localStorage.getItem(storageKey("items"))!).state.items,
  ).toEqual([]);
});

it("rejects invalid edits without changing memory or persisted data", () => {
  const item = store.getState().addItem({ title: "Keep", description: "" });
  const saved = localStorage.getItem(storageKey("items"));
  expect(() =>
    store.getState().updateItem(item.id, { title: " ", description: "" }),
  ).toThrow();
  expect(store.getState().items).toEqual([item]);
  expect(localStorage.getItem(storageKey("items"))).toBe(saved);
});

it.each(["add", "update", "remove", "clear"])(
  "rolls back a failed %s and permits retry",
  (operation) => {
    const item = store.getState().addItem({ title: "Keep", description: "" });
    const saved = localStorage.getItem(storageKey("items"));
    const perform = () => {
      const state = store.getState();
      if (operation === "add") state.addItem({ title: "New", description: "" });
      if (operation === "update")
        state.updateItem(item.id, { title: "Updated", description: "" });
      if (operation === "remove") state.removeItem(item.id);
      if (operation === "clear") state.clearItems();
    };
    const spy = vi
      .spyOn(Storage.prototype, "setItem")
      .mockImplementation(() => {
        throw new Error("Storage full");
      });
    expect(perform).toThrow("Storage full");
    expect(store.getState().items).toEqual([item]);
    expect(localStorage.getItem(storageKey("items"))).toBe(saved);
    spy.mockRestore();
    perform();
    expect(store.getState().items).not.toEqual([item]);
  },
);

it.each([
  "broken JSON",
  JSON.stringify({ state: { items: [{ id: 42 }] }, version: 1 }),
  JSON.stringify({ state: { items: "invalid" }, version: 0 }),
])("recovers from corrupt saved data: %s", async (saved) => {
  localStorage.setItem(storageKey("items"), saved);
  await store.persist.rehydrate();
  expect(store.getState().items).toEqual([]);
  store.getState().addItem({ title: "Recovered", description: "" });
  expect(
    JSON.parse(localStorage.getItem(storageKey("items"))!).state.items[0].title,
  ).toBe("Recovered");
});
