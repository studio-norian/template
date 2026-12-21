import { addPluginListener, invoke } from "@tauri-apps/api/core";
import { isNativeRuntime } from "@/lib/platform/runtime";
import type { Transport, Message } from "@/lib/push/types";
import { notificationWorker } from "@/lib/push/worker";
import { routeFor } from "@/lib/push/config";

export function platform() {
  if (!isNativeRuntime()) return "web";
  return (
    (window as Window & { __PUSH_PLATFORM__?: string }).__PUSH_PLATFORM__ ??
    "unknown"
  );
}
const command = <T>(name: string, args?: Record<string, unknown>) =>
  invoke<T>("plugin:notifications|" + name, args);

export function androidConfigured() {
  return (
    platform() !== "android" ||
    Boolean(
      (window as Window & { __PUSH_ANDROID_CONFIGURED__?: boolean })
        .__PUSH_ANDROID_CONFIGURED__,
    )
  );
}
export function supportsNotifications() {
  if (platform() === "web")
    return (
      window.isSecureContext &&
      "Notification" in window &&
      "PushManager" in window &&
      "serviceWorker" in navigator
    );
  return ["linux", "android", "macos", "ios", "windows"].includes(platform());
}
export async function permitted(ask: boolean) {
  if (!supportsNotifications()) throw Error("unsupported");
  if (platform() === "web") {
    if (Notification.permission === "granted") return true;
    return ask && (await Notification.requestPermission()) === "granted";
  }
  if (await command<boolean>("is_permission_granted")) return true;
  return ask && (await command<string>("request_permission")) === "granted";
}
export async function address(): Promise<{
  transport: Transport;
  token: string;
}> {
  const os = platform();
  if (os === "web")
    return {
      transport: "fcm-web",
      token: await (await import("@/lib/push/firebase")).webToken(),
    };
  if (os === "linux") return { transport: "active", token: "" };
  const transport = (
    {
      ios: "apns-ios",
      macos: "apns-macos",
      android: "fcm-android",
      windows: "wns",
    } as const
  )[os as "ios" | "macos" | "android" | "windows"];
  if (!transport) throw Error("unsupported");
  try {
    const token = await command<string>("register_for_push_notifications");
    if (!token) throw Error("registration");
    return { transport, token };
  } catch (error) {
    if (os === "windows") return { transport: "active", token: "" };
    throw error;
  }
}
export async function release(transport: Transport) {
  if (transport === "fcm-web")
    await (await import("@/lib/push/firebase")).removeWebToken();
  else if (transport !== "active" && androidConfigured())
    await command("unregister_for_push_notifications");
}
export async function notifyLocal(message: Message) {
  const route = routeFor(message.route);
  if (platform() === "web") {
    const worker = await notificationWorker();
    await worker.showNotification(message.title, {
      body: message.body,
      data: { route },
    });
  } else
    await command("notify", {
      options: { title: message.title, body: message.body, extra: { route } },
    });
}
export async function listenNative(
  open: (route: string) => void,
  refresh: () => void,
) {
  if (platform() === "web") return () => {};
  const listeners: Array<{ unregister: () => Promise<void> }> = [];
  const stop = () => {
    for (const listener of listeners)
      void listener.unregister().catch(() => {});
    void command("set_click_listener_active", { active: false }).catch(
      () => {},
    );
  };
  try {
    listeners.push(
      await addPluginListener<{ data?: { route?: string } }>(
        "notifications",
        "notificationClicked",
        (event) => open(routeFor(event.data?.route)),
      ),
    );
    await command("set_click_listener_active", { active: true });
    if (platform() === "android") {
      listeners.push(
        await addPluginListener("notifications", "push-token", refresh),
      );
      listeners.push(
        await addPluginListener<{
          source?: string;
          title?: string;
          body?: string;
          extra?: { route?: string };
        }>("notifications", "notification", (event) => {
          if (event.source === "push" && event.title)
            void notifyLocal({
              title: event.title,
              body: event.body ?? "",
              route: routeFor(event.extra?.route),
            }).catch(() => {});
        }),
      );
    }
    return stop;
  } catch (error) {
    stop();
    throw error;
  }
}
