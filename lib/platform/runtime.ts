import { isTauri } from "@tauri-apps/api/core";

export function isNativeRuntime() {
  return typeof window !== "undefined" && isTauri();
}
