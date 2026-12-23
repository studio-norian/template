import { afterEach, expect, test, vi } from "vitest";
import { z } from "zod";
import { usePreferencesStore as prefs } from "@/stores/preferences";
import { useItemsStore as items } from "@/features/items/stores/items-store";
import { localCollection } from "@/lib/platform/local-collection";
import { getFirebaseClient } from "@/lib/firebase/client";
import { parseFirebaseConfig, readFirebaseConfig } from "@/lib/firebase/config";
import { safeEndpoint } from "@/lib/push/config";
import { storageKey } from "@/config/storage";
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.doUnmock("@/config/app.json");
});
test("browser storage and Firebase remain inactive during server rendering", async () => {
  vi.stubGlobal("window", undefined);
  await prefs.persist.rehydrate();
  await items.persist.rehydrate();
  items.persist.clearStorage();
  items.setState({ items: [] });
  await expect(getFirebaseClient()).rejects.toThrow(/browser runtime/);
});
test("migration rejects corrupt rows and supports WebViews without randomUUID", async () => {
  localStorage.setItem(
    storageKey("items"),
    JSON.stringify({ version: 0, state: { items: [null] } }),
  );
  await items.persist.rehydrate();
  expect(items.getState().items).toEqual([]);
  vi.stubGlobal("crypto", {});
  const row = items.getState().addItem({ title: "Sample", description: "" });
  expect(row.id).toMatch(/^item-/);
  items.persist.clearStorage();
  expect(localStorage.getItem(storageKey("items"))).toBeNull();
});
test("saved preferences migrate and can be removed independently of collections", async () => {
  const key = storageKey("preferences");
  localStorage.setItem(
    key,
    JSON.stringify({
      version: 0,
      state: { language: "es", sidebarCollapsed: true },
    }),
  );
  await prefs.persist.rehydrate();
  expect(prefs.getState()).toMatchObject({
    language: "es",
    sidebarCollapsed: true,
  });
  const rows = localCollection("sample", z.array(z.string()));
  rows.update(() => ["saved"]);
  prefs.persist.clearStorage();
  expect(localStorage.getItem(key)).toBeNull();
  expect(rows.list()).toEqual(["saved"]);
});
test("invalid languages fail at startup and derived projects namespace theme storage", async () => {
  vi.resetModules();
  vi.doMock("@/config/app.json", () => ({
    default: { storagePrefix: "sample", defaultLanguage: "invalid" },
  }));
  expect((await import("@/config/storage")).themeKey).toBe("sample.theme");
  await expect(import("@/config/languages")).rejects.toThrow(
    /Unsupported default/,
  );
});
test("push endpoints reject malformed or insecure public addresses", () => {
  expect(safeEndpoint("bad")).toBe(false);
  expect(safeEndpoint("http://example.org")).toBe(false);
  expect(safeEndpoint("http://localhost:9999")).toBe(true);
});
test("Firebase rejects insecure database URLs and normalizes sender IDs", () => {
  vi.stubEnv("NEXT_PUBLIC_FIREBASE_ENABLED", "false");
  expect(readFirebaseConfig()).toBeNull();
  const env = {
    enabled: "true",
    apiKey: "key",
    authDomain: "example.invalid",
    appId: "app",
    projectId: "sample",
    storageBucket: "example.invalid",
  };
  expect(() =>
    parseFirebaseConfig({ ...env, databaseURL: "http://example.invalid" }),
  ).toThrow(/HTTPS/);
  expect(
    parseFirebaseConfig({ ...env, messagingSenderId: " 123 " })?.options
      .messagingSenderId,
  ).toBe("123");
});

test("a valid legacy collection migrates without dropping descriptions", async () => {
  const row = { id: "old", title: "Existing", description: "Text" };
  localStorage.setItem(
    storageKey("items"),
    JSON.stringify({ version: 0, state: { items: [row] } }),
  );
  await items.persist.rehydrate();
  expect(items.getState().items).toEqual([row]);
});
test("configured push requires a capability and a public flag", async () => {
  vi.resetModules();
  vi.doMock("@/config/capabilities.json", () => ({
    default: { notifications: true },
  }));
  vi.stubEnv("NEXT_PUBLIC_PUSH_ENABLED", "true");
  try {
    expect((await import("@/lib/push/config")).enabled).toBe(true);
  } finally {
    vi.doUnmock("@/config/capabilities.json");
  }
});

test("system typography uses the platform font", async () => {
  vi.resetModules();
  vi.doMock("@/config/design.json", async (original) => ({
    default: {
      ...(await original<{ default: typeof import("@/config/design.json") }>())
        .default,
      typography: "system",
    },
  }));
  try {
    expect((await import("@/styles/theme")).theme.fontFamily).toContain(
      "system-ui",
    );
  } finally {
    vi.doUnmock("@/config/design.json");
  }
});
