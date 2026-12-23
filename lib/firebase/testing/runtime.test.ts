import appConfig from "@/config/app.json";
import { afterEach, describe, expect, it, vi } from "vitest";
import { parseFirebaseConfig } from "../config";

const mocks = vi.hoisted(() => ({
  app: { name: "mock-client" },
  initializeApp: vi.fn(),
  deleteApp: vi.fn(),
  initializeAuth: vi.fn(),
  initializeFirestore: vi.fn(),
  getStorage: vi.fn(),
  getFunctions: vi.fn(),
  getDatabase: vi.fn(),
  authEmulator: vi.fn(),
  firestoreEmulator: vi.fn(),
  storageEmulator: vi.fn(),
  functionsEmulator: vi.fn(),
  databaseEmulator: vi.fn(),
}));
vi.mock("firebase/app", () => ({
  initializeApp: mocks.initializeApp,
  deleteApp: mocks.deleteApp,
}));
vi.mock("firebase/auth", () => ({
  initializeAuth: mocks.initializeAuth,
  connectAuthEmulator: mocks.authEmulator,
  browserLocalPersistence: {},
  browserSessionPersistence: {},
  inMemoryPersistence: {},
}));
vi.mock("firebase/firestore", () => ({
  initializeFirestore: mocks.initializeFirestore,
  connectFirestoreEmulator: mocks.firestoreEmulator,
  memoryLocalCache: () => ({ kind: "memory" }),
}));
vi.mock("firebase/storage", () => ({
  getStorage: mocks.getStorage,
  connectStorageEmulator: mocks.storageEmulator,
}));
vi.mock("firebase/functions", () => ({
  getFunctions: mocks.getFunctions,
  connectFunctionsEmulator: mocks.functionsEmulator,
}));
vi.mock("firebase/database", () => ({
  getDatabase: mocks.getDatabase,
  connectDatabaseEmulator: mocks.databaseEmulator,
}));

afterEach(() => {
  Reflect.deleteProperty(globalThis, "__" + appConfig.slug + "Firebase");
  vi.unstubAllGlobals();
  vi.resetAllMocks();
  vi.resetModules();
});

function config() {
  return parseFirebaseConfig({
    enabled: "true",
    apiKey: "demo",
    authDomain: "demo-template.firebaseapp.com",
    projectId: "demo-template",
    appId: "demo",
    storageBucket: "demo-template.appspot.com",
    databaseURL: "https://demo-template-default-rtdb.firebaseio.com",
    useEmulators: "true",
  })!;
}

describe("Firebase runtime", () => {
  it("connects each service before use once, including concurrent requests and HMR", async () => {
    mocks.initializeApp.mockReturnValue(mocks.app);
    mocks.initializeAuth.mockReturnValue({ name: "auth" });
    mocks.initializeFirestore.mockReturnValue({ name: "firestore" });
    mocks.getStorage.mockReturnValue({ name: "storage" });
    mocks.getFunctions.mockReturnValue({ name: "functions" });
    mocks.getDatabase.mockReturnValue({ name: "database" });
    const { initializeFirebaseClient } = await import("../runtime");
    const [first, second] = await Promise.all([
      initializeFirebaseClient(config()),
      initializeFirebaseClient(config()),
    ]);
    expect(first).toBe(second);
    expect(mocks.authEmulator).toHaveBeenCalledWith(
      first.auth,
      "http://127.0.0.1:9099",
    );
    expect(mocks.firestoreEmulator).toHaveBeenCalledWith(
      first.firestore,
      "127.0.0.1",
      8080,
    );
    expect(mocks.storageEmulator).toHaveBeenCalledWith(
      first.storage,
      "127.0.0.1",
      9199,
    );
    expect(mocks.databaseEmulator).toHaveBeenCalledWith(
      first.database,
      "127.0.0.1",
      9000,
    );
    expect(mocks.functionsEmulator).toHaveBeenCalledWith(
      first.functions,
      "127.0.0.1",
      5001,
    );
    vi.resetModules();
    expect(
      await (await import("../runtime")).initializeFirebaseClient(config()),
    ).toBe(first);
    expect(mocks.initializeApp).toHaveBeenCalledTimes(1);
    expect(mocks.authEmulator).toHaveBeenCalledTimes(1);
    expect(() =>
      initializeFirebaseClient({ ...config(), emulatorHost: "other-host" }),
    ).toThrow("Reload");
  });

  it("never initializes during prerendering", async () => {
    vi.stubGlobal("window", undefined);
    const { initializeFirebaseClient } = await import("../runtime");
    expect(() => initializeFirebaseClient(config())).toThrow("browser runtime");
    expect(mocks.initializeApp).not.toHaveBeenCalled();
  });

  it("disposes a partially initialized app and keeps failure explicit until reload", async () => {
    mocks.initializeApp.mockReturnValue(mocks.app);
    mocks.initializeAuth.mockImplementation(() => {
      throw new Error("unavailable");
    });
    const { initializeFirebaseClient } = await import("../runtime");
    await expect(initializeFirebaseClient(config())).rejects.toThrow(
      "unavailable",
    );
    expect(mocks.deleteApp).toHaveBeenCalledWith(mocks.app);
    await expect(initializeFirebaseClient(config())).rejects.toThrow(
      "unavailable",
    );
    expect(mocks.initializeApp).toHaveBeenCalledTimes(1);
  });
});

it("omits the optional database emulator when no database URL exists", async () => {
  const input = config();
  delete input.options.databaseURL;
  const { initializeFirebaseClient } = await import("../runtime");
  const client = await initializeFirebaseClient(input);
  expect(client.database).toBeNull();
  expect(mocks.databaseEmulator).not.toHaveBeenCalled();
});
