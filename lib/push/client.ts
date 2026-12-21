import { storageKey } from "@/config/storage";
import {
  anonymous,
  enabled,
  endpoint,
  options,
  routeFor,
  safeEndpoint,
  vapidKey,
} from "./config";
import type { PushIdentity, Status, Transport, Message } from "./types";
import {
  platform,
  androidConfigured,
  supportsNotifications,
  permitted,
  address,
  release,
  listenNative,
  notifyLocal,
} from "@/lib/platform/push";

type Installation = {
  secret: string;
  uid: string;
  transport: Transport;
  pending?: boolean;
};
const key = storageKey("push.v1");
const subscribers = new Set<() => void>();
let state: Status = "off";
let identity: PushIdentity | null | undefined;
let chain = Promise.resolve();
let lastSync = 0;
let refresh: () => void = () => {};
function update(value: Status) {
  state = value;
  subscribers.forEach((fn) => fn());
}
export const snapshot = () => state;
export function subscribe(fn: () => void) {
  subscribers.add(fn);
  return () => {
    subscribers.delete(fn);
  };
}
export function setPushIdentity(user: PushIdentity | null) {
  identity = user;
  if (enabled) refresh();
}
function read(): Installation | null {
  const raw = localStorage.getItem(key);
  if (!raw) return null;
  const record = JSON.parse(raw);
  if (typeof record?.uid !== "string" || !/^[a-f0-9]{64}$/.test(record.secret))
    throw Error("storage");
  return record;
}
function save(record: Installation) {
  localStorage.setItem(key, JSON.stringify(record));
}
function randomSecret() {
  return Array.from(crypto.getRandomValues(new Uint8Array(32)), (x) =>
    x.toString(16).padStart(2, "0"),
  ).join("");
}
function configured() {
  return (
    androidConfigured() &&
    (!anonymous ||
      process.env.NEXT_PUBLIC_FIREBASE_ENABLED === "true" ||
      Object.values(options).every(Boolean)) &&
    safeEndpoint(endpoint) &&
    (platform() !== "web" ||
      Boolean(vapidKey && Object.values(options).every(Boolean)))
  );
}
async function request(action: string, body: object, user?: PushIdentity) {
  if (!safeEndpoint(endpoint)) throw Error("configuration");
  const token = await user?.getIdToken();
  const response = await fetch(endpoint + "/" + action, {
    method: "POST",
    redirect: "error",
    credentials: "omit",
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: "Bearer " + token } : {}),
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw Error(response.status === 401 ? "signIn" : "error");
  return response.json();
}
async function currentUser() {
  if (identity) return identity;
  if (!anonymous || process.env.NEXT_PUBLIC_FIREBASE_ENABLED === "true")
    return null;
  return (await import("./firebase")).anonymousIdentity();
}
async function revoke(record: Installation) {
  save({ ...record, pending: true });
  try {
    await request("revoke", { secret: record.secret });
    await release(record.transport);
    localStorage.removeItem(key);
    lastSync = 0;
  } catch {
    update("pending");
    return false;
  }
  return true;
}
function serialize(task: () => Promise<void>) {
  chain = chain.then(task).catch((error: unknown) => {
    const code = error instanceof Error ? error.message : "";
    update(
      code === "signIn" || code === "unsupported" || code === "configuration"
        ? code
        : "error",
    );
  });
  return chain;
}
export function disablePush() {
  return serialize(async () => {
    update("busy");
    const record = read();
    if (!record || (await revoke(record))) update("off");
  });
}
async function sync(ask: boolean, permission?: Promise<boolean>) {
  let record = read();
  if (record?.pending) {
    if (!(await revoke(record))) return;
    record = null;
  }
  if (
    record &&
    identity === null &&
    (!anonymous || process.env.NEXT_PUBLIC_FIREBASE_ENABLED === "true")
  ) {
    if (await revoke(record)) update("signIn");
    return;
  }
  if (!configured()) {
    update("configuration");
    return;
  }
  if (!supportsNotifications()) {
    update("unsupported");
    return;
  }
  if (!record && !ask) {
    update("off");
    return;
  }
  if (
    !ask &&
    identity === undefined &&
    process.env.NEXT_PUBLIC_FIREBASE_ENABLED === "true"
  )
    return;
  const user = await currentUser();
  if (record && user?.uid !== record.uid) {
    if (!(await revoke(record))) return;
    record = null;
    if (!ask) {
      update(user ? "off" : "signIn");
      return;
    }
  }
  if (!user) {
    update("signIn");
    return;
  }
  if (!(await (permission ?? permitted(false)))) {
    if (record && !(await revoke(record))) return;
    update("denied");
    return;
  }
  const target = await address();
  const next = {
    secret: record?.secret ?? randomSecret(),
    uid: user.uid,
    transport: target.transport,
  };
  save(next);
  await request("register", { secret: next.secret, ...target }, user);
  lastSync = Date.now();
  update("enabled");
}
export function enablePush() {
  if (!enabled || !configured()) {
    update("configuration");
    return;
  }
  if (
    !identity &&
    (!anonymous || process.env.NEXT_PUBLIC_FIREBASE_ENABLED === "true")
  ) {
    update("signIn");
    return;
  }
  update("busy");
  // Request the browser permission synchronously within the user gesture.
  const permission = permitted(true).catch(() => false);
  return serialize(() => sync(true, permission));
}
export function testLocal(local: Message) {
  if (!enabled || !supportsNotifications()) return update("unsupported");
  const active = state === "enabled" || state === "sent";
  const permission = permitted(true).catch(() => false);
  update("busy");
  return serialize(async () => {
    if (!(await permission)) {
      const record = read();
      if (record && !(await revoke(record))) return;
      update("denied");
      return;
    }
    await notifyLocal(local);
    update(active ? "sent" : "localSent");
  });
}
export function testPush() {
  return serialize(async () => {
    const record = read();
    if (!record || record.pending) throw Error("off");
    const user = await currentUser();
    if (!user || record.uid !== user.uid) throw Error("signIn");
    update("busy");
    await request("test", { secret: record.secret }, user);
    update("sent");
  });
}
export function startPush(open: (path: string) => void) {
  if (!enabled) return () => {};
  const initial = new URL(location.href);
  if (initial.searchParams.has("pushRoute")) {
    const route = routeFor(initial.searchParams.get("pushRoute"));
    initial.searchParams.delete("pushRoute");
    history.replaceState(history.state, "", initial);
    open(route);
  }
  let stopped = false;
  let unlisten: (() => void) | undefined;
  refresh = () => {
    if (!stopped) void serialize(() => sync(false));
  };
  const resume = () => {
    if (document.visibilityState !== "hidden") refresh();
  };
  const online = () => refresh();
  void listenNative(open, online)
    .then((stop) => {
      if (stopped) stop();
      else unlisten = stop;
    })
    .catch(() => update("error"));
  window.addEventListener("online", online);
  document.addEventListener("visibilitychange", resume);
  refresh();
  const interval = setInterval(() => {
    if (state === "busy") return;
    if (
      (lastSync > 0 && Date.now() - lastSync > 6 * 3600000) ||
      state === "pending"
    ) {
      refresh();
      return;
    }
    if (platform() === "linux" || platform() === "windows")
      void serialize(async () => {
        const record = read();
        if (record?.transport !== "active" || record.pending) return;
        const user = await currentUser();
        if (user?.uid !== record.uid) return;
        const { messages } = await request(
          "poll",
          { secret: record.secret },
          user,
        );
        for (const message of messages) await notifyLocal(message);
      });
  }, 30000);
  return () => {
    stopped = true;
    unlisten?.();
    clearInterval(interval);
    window.removeEventListener("online", online);
    document.removeEventListener("visibilitychange", resume);
  };
}
