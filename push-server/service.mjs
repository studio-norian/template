import { createHash, randomUUID } from "node:crypto";
import { validTarget } from "./providers.mjs";
const hash = (value) => createHash("sha256").update(value).digest("hex");
const ttl = 30 * 86400000;
export class RequestError extends Error {
  constructor(status) {
    super("Request rejected");
    this.status = status;
  }
}
export function createService({ verify, store, send, now = Date.now }) {
  async function dispatch(id, device, input) {
    const { title, body, route = "/" } = input;
    if (
      !title ||
      typeof title !== "string" ||
      title.length > 100 ||
      typeof body !== "string" ||
      body.length > 500 ||
      typeof route !== "string" ||
      route.length > 180 ||
      !/^\/(?:[a-z0-9-]+\/)*[a-z0-9-]*$/.test(route)
    )
      throw new RequestError(400);
    const message = { id: randomUUID(), title, body, route };
    if (device.transport === "active") {
      await store.change(id, (current) => {
        if (current?.uid !== device.uid || current.transport !== "active")
          throw new RequestError(409);
        return {
          ...current,
          queue: [
            ...current.queue,
            { ...message, expires: now() + 3600000 },
          ].slice(-20),
        };
      });
    } else if (!(await send(device, message))) {
      await store.change(id, (current) =>
        current?.token === device.token ? null : current,
      );
      throw new RequestError(410);
    }
  }
  return {
    async handle(action, authorization, input) {
      if (!["register", "revoke", "test", "poll"].includes(action))
        throw new RequestError(404);
      const secret = input?.secret;
      if (typeof secret !== "string" || !/^[a-f0-9]{64}$/.test(secret))
        throw new RequestError(400);
      const id = hash(secret);
      // A per-installation random capability only permits deletion after sign-out.
      if (action === "revoke") {
        await store.change(id, () => null);
        return {};
      }
      if (!/^Bearer [^ ]+$/.test(authorization ?? ""))
        throw new RequestError(401);
      let uid;
      try {
        ({ uid } = await verify(authorization.slice(7)));
      } catch {
        throw new RequestError(401);
      }
      if (!uid) throw new RequestError(401);
      if (action === "register") {
        const { transport, token } = input;
        if (!validTarget(transport, token)) throw new RequestError(400);
        await store.change(id, (previous) => {
          if (previous && previous.uid !== uid) throw new RequestError(403);
          return {
            uid,
            token,
            transport,
            expires: now() + ttl,
            queue: transport === "active" ? (previous?.queue ?? []) : [],
            tested: previous?.tested ?? 0,
          };
        });
        return {};
      }
      let messages = [];
      const device = await store.change(id, (current) => {
        if (!current || current.uid !== uid || current.expires <= now())
          throw new RequestError(403);
        if (action === "poll") {
          if (current.transport !== "active") throw new RequestError(400);
          messages = current.queue.filter((m) => m.expires > now());
          return { ...current, queue: [] };
        }
        if (current.tested && now() - current.tested < 30000)
          throw new RequestError(429);
        return { ...current, tested: now() };
      });
      if (action === "poll") return { messages };
      await dispatch(id, device, {
        title: "Push",
        body: "✓",
        route: "/settings",
      });
      return {};
    },
    // Only callable from trusted server code. There is no public arbitrary-send route.
    async sendToUser(uid, message) {
      const devices = await store.devices(uid);
      return Promise.allSettled(
        devices
          .filter(([, d]) => d.uid === uid && d.expires > now())
          .map(([id, d]) => dispatch(id, d, message)),
      );
    },
  };
}
