import { defaultLanguage } from "@/config/languages";
import { storageKey } from "@/config/storage";
import { beforeEach, expect, it, vi } from "vitest";
import { usePreferencesStore as store } from "../preferences";

beforeEach(() => {
  store.getState().resetPreferences();
  localStorage.clear();
});

it("restores language and sidebar, then persists reset defaults", async () => {
  store.getState().setLanguage("es");
  store.getState().toggleSidebar();
  const saved = localStorage.getItem(storageKey("preferences"))!;
  store.getState().resetPreferences();
  localStorage.setItem(storageKey("preferences"), saved);
  await store.persist.rehydrate();
  expect(store.getState()).toMatchObject({
    language: "es",
    sidebarCollapsed: true,
  });
  store.getState().resetPreferences();
  expect(
    JSON.parse(localStorage.getItem(storageKey("preferences"))!).state,
  ).toEqual({ language: defaultLanguage, sidebarCollapsed: false });
});

it.each([0, 1])(
  "sanitizes invalid persisted fields at version %i",
  async (version) => {
    localStorage.setItem(
      storageKey("preferences"),
      JSON.stringify({
        version,
        state: {
          language: "invalid",
          sidebarCollapsed: "yes",
          setLanguage: "not a function",
        },
      }),
    );
    await store.persist.rehydrate();
    expect(store.getState()).toMatchObject({
      language: defaultLanguage,
      sidebarCollapsed: false,
    });
    store.getState().setLanguage("es");
    expect(store.getState().language).toBe("es");
  },
);

it("keeps defaults after malformed JSON and overwrites it on the next change", async () => {
  localStorage.setItem(storageKey("preferences"), "{");
  await store.persist.rehydrate();
  expect(store.getState().language).toBe(defaultLanguage);
  store.getState().setSidebarCollapsed(true);
  expect(
    JSON.parse(localStorage.getItem(storageKey("preferences"))!).state
      .sidebarCollapsed,
  ).toBe(true);
});

it("keeps preferences usable after storage denies writes and retries on the next change", () => {
  const write = vi
    .spyOn(Storage.prototype, "setItem")
    .mockImplementationOnce(() => {
      throw new DOMException("Full", "QuotaExceededError");
    });
  try {
    store.getState().toggleSidebar();
    expect(store.getState().sidebarCollapsed).toBe(true);
    expect(localStorage.getItem(storageKey("preferences"))).toBeNull();
    store.getState().setLanguage("es");
    expect(
      JSON.parse(localStorage.getItem(storageKey("preferences"))!).state,
    ).toEqual({ sidebarCollapsed: true, language: "es" });
  } finally {
    write.mockRestore();
  }
});

it("handles blocked storage access during hydration and reset", async () => {
  const blocked = vi
    .spyOn(window, "localStorage", "get")
    .mockImplementation(() => {
      throw new DOMException("Blocked", "SecurityError");
    });
  try {
    await store.persist.rehydrate();
    expect(store.persist.hasHydrated()).toBe(true);
    store.getState().toggleSidebar();
    store.getState().resetPreferences();
    expect(store.getState().sidebarCollapsed).toBe(false);
    await store.persist.clearStorage();
    expect(blocked).toHaveBeenCalled();
  } finally {
    blocked.mockRestore();
  }
});
