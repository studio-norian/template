import { isNativeRuntime } from "./runtime";

export async function logError(message: string) {
  if (isNativeRuntime()) {
    try {
      const { error } = await import("@tauri-apps/plugin-log");
      await error(message);
      return;
    } catch {
      // Logging must not hide the original operation failure.
    }
  }
  console.error(message);
}
