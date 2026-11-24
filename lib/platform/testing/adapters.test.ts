import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { isTauri } from "@tauri-apps/api/core";
import { openUrl } from "@tauri-apps/plugin-opener";
import { error } from "@tauri-apps/plugin-log";
import { openExternalUrl } from "../opener";
import { logError } from "../log";
import { isNativeRuntime } from "../runtime";

vi.mock("@tauri-apps/api/core", () => ({ isTauri: vi.fn() }));
vi.mock("@tauri-apps/plugin-opener", () => ({ openUrl: vi.fn() }));
vi.mock("@tauri-apps/plugin-log", () => ({ error: vi.fn() }));
beforeEach(() => {
  vi.mocked(isTauri).mockReturnValue(false);
  vi.mocked(openUrl).mockResolvedValue();
  vi.mocked(error).mockResolvedValue();
});
afterEach(() => vi.unstubAllGlobals());

it("opens web URLs without exposing the opener window", async () => {
  const open = vi.spyOn(window, "open").mockReturnValue(null);
  await openExternalUrl("https://example.com");
  expect(open).toHaveBeenCalledWith(
    "https://example.com/",
    "_blank",
    "noopener,noreferrer",
  );
  expect(openUrl).not.toHaveBeenCalled();
});
it.each([
  "javascript:alert(1)",
  "file:///private/data",
  "data:text/html,test",
  "not a URL",
])("rejects unsafe or malformed URL %s", async (url) => {
  const open = vi.spyOn(window, "open").mockReturnValue(null);
  await expect(openExternalUrl(url)).rejects.toThrow();
  expect(open).not.toHaveBeenCalled();
  expect(openUrl).not.toHaveBeenCalled();
});
it("routes native URLs to the plugin and preserves plugin failures", async () => {
  vi.mocked(isTauri).mockReturnValue(true);
  await openExternalUrl("http://example.com");
  expect(openUrl).toHaveBeenCalledWith("http://example.com/");
  vi.mocked(openUrl).mockRejectedValue(new Error("Permission denied"));
  await expect(openExternalUrl("https://example.com")).rejects.toThrow(
    "Permission denied",
  );
});
it("does not use the native bridge during server rendering", async () => {
  vi.stubGlobal("window", undefined);
  expect(isNativeRuntime()).toBe(false);
  expect(isTauri).not.toHaveBeenCalled();
  await expect(openExternalUrl("https://example.com")).rejects.toThrow(
    "client runtime",
  );
});
it("logs on the web and falls back when native logging fails", async () => {
  const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
  await logError("web failure");
  expect(consoleError).toHaveBeenCalledWith("web failure");
  vi.mocked(isTauri).mockReturnValue(true);
  await logError("native failure");
  expect(error).toHaveBeenCalledWith("native failure");
  expect(consoleError).not.toHaveBeenCalledWith("native failure");
  vi.mocked(error).mockRejectedValue(new Error("Bridge unavailable"));
  await expect(logError("original failure")).resolves.toBeUndefined();
  expect(consoleError).toHaveBeenCalledWith("original failure");
});
