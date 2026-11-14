import { isNativeRuntime } from "./runtime";

/** Call directly from a user gesture so browser popup policies are respected. */
export async function openExternalUrl(value: string) {
  const url = new URL(value);
  if (!["https:", "http:"].includes(url.protocol)) {
    throw new Error("Unsupported external URL protocol");
  }
  if (typeof window === "undefined") {
    throw new Error("Opening URLs requires a client runtime");
  }
  if (isNativeRuntime()) {
    const { openUrl } = await import("@tauri-apps/plugin-opener");
    await openUrl(url.href);
  } else {
    window.open(url.href, "_blank", "noopener,noreferrer");
  }
}
