import capabilities from "@/config/capabilities.json";
import views from "@/config/views.json";
export const enabled =
  capabilities.notifications === true &&
  process.env.NEXT_PUBLIC_PUSH_ENABLED === "true";
export const endpoint =
  process.env.NEXT_PUBLIC_PUSH_URL?.trim().replace(/\/+$/, "") ?? "";
export const vapidKey = (
  process.env.NEXT_PUBLIC_PUSH_VAPID_KEY ||
  process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY
)?.trim();
export const anonymous = process.env.NEXT_PUBLIC_PUSH_ANONYMOUS === "true";
export const options = {
  projectId:
    process.env.NEXT_PUBLIC_PUSH_PROJECT_ID ||
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId:
    process.env.NEXT_PUBLIC_PUSH_APP_ID ||
    process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  apiKey:
    process.env.NEXT_PUBLIC_PUSH_API_KEY ||
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  messagingSenderId:
    process.env.NEXT_PUBLIC_PUSH_MESSAGING_SENDER_ID ||
    process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
};
export function safeEndpoint(input: string) {
  try {
    const url = new URL(input);
    return (
      !url.username &&
      !url.password &&
      !url.hash &&
      !url.search &&
      (url.protocol === "https:" ||
        (url.protocol === "http:" &&
          ["127.0.0.1", "localhost"].includes(url.hostname)))
    );
  } catch {
    return false;
  }
}
export function routeFor(value: unknown) {
  return (
    views.find((view) => view.id !== "not-found" && view.path === value)
      ?.path ?? "/"
  );
}
