import { describe, expect, it } from "vitest";
import { parseFirebaseConfig, type FirebaseEnvironment } from "../config";

const configured: FirebaseEnvironment = {
  enabled: "true",
  apiKey: "public-key",
  authDomain: "example.firebaseapp.com",
  projectId: "example",
  appId: "app-id",
  storageBucket: "example.firebasestorage.app",
};

describe("Firebase configuration", () => {
  it("leaves an unconfigured template usable", () => {
    expect(parseFirebaseConfig({})).toBeNull();
    expect(
      parseFirebaseConfig({ enabled: "false", projectId: "partial" }),
    ).toBeNull();
  });
  it("rejects enabled partial configuration and ambiguous flags", () => {
    expect(() => parseFirebaseConfig({ enabled: "true" })).toThrow("apiKey");
    expect(() => parseFirebaseConfig({ enabled: "yes" })).toThrow(
      "true or false",
    );
    expect(() =>
      parseFirebaseConfig({ ...configured, useEmulators: "1" }),
    ).toThrow("true or false");
  });
  it("uses the supplied bucket/region/URL without guessing cloud resources", () => {
    const config = parseFirebaseConfig({
      ...configured,
      functionsRegion: "europe-west1",
      databaseURL: "https://example-default-rtdb.firebaseio.com",
    });
    expect(config?.options.storageBucket).toBe("example.firebasestorage.app");
    expect(config?.functionsRegion).toBe("europe-west1");
    expect(config?.emulatorHost).toBeNull();
  });
  it("isolates emulators to demo projects and blocks production bundles", () => {
    expect(() =>
      parseFirebaseConfig({ ...configured, useEmulators: "true" }),
    ).toThrow("demo-");
    expect(() =>
      parseFirebaseConfig({ ...configured, projectId: "demo-template" }),
    ).toThrow("requires emulators");
    const demo = {
      ...configured,
      projectId: "demo-template",
      useEmulators: "true",
    };
    expect(parseFirebaseConfig(demo)?.emulatorHost).toBe("127.0.0.1");
    expect(() =>
      parseFirebaseConfig({ ...demo, nodeEnv: "production" }),
    ).toThrow("development-only");
    expect(() =>
      parseFirebaseConfig({ ...demo, emulatorHost: "https://localhost:9099" }),
    ).toThrow("hostname");
  });
});
