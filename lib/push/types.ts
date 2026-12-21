export type PushIdentity = { uid: string; getIdToken: () => Promise<string> };
export type Message = { title: string; body: string; route: string };
export type Transport =
  "fcm-web" | "fcm-android" | "apns-ios" | "apns-macos" | "wns" | "active";
export type Status =
  | "off"
  | "busy"
  | "enabled"
  | "denied"
  | "unsupported"
  | "configuration"
  | "signIn"
  | "error"
  | "sent"
  | "localSent"
  | "pending";
