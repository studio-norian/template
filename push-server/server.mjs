import { createHash } from "node:crypto";
import { createServer } from "node:http";
import { pathToFileURL } from "node:url";
import { initializeApp, applicationDefault } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getMessaging } from "firebase-admin/messaging";
import { getFirestore } from "firebase-admin/firestore";
import { createService, RequestError } from "./service.mjs";
import { deliver } from "./providers.mjs";

export function createSender() {
  const app = initializeApp({ credential: applicationDefault() });
  const db = getFirestore(app);
  const devices = db.collection("_pushDevices");
  return createService({
    verify: (token) => getAuth(app).verifyIdToken(token, true),
    send: (device, message) => deliver(device, message, getMessaging(app)),
    store: {
      change: (id, update) =>
        db.runTransaction(async (tx) => {
          const ref = devices.doc(id);
          const old = (await tx.get(ref)).data();
          const next = update(old);
          // One owner per provider address even after clearing browser storage.
          const owner = (device) =>
            device?.token
              ? db.collection("_pushTokens").doc(
                  createHash("sha256")
                    .update(device.transport + ":" + device.token)
                    .digest("hex"),
                )
              : null;
          const before = owner(old);
          const after = owner(next);
          if (before?.id !== after?.id) {
            const other = after && (await tx.get(after)).data()?.id;
            if (other && other !== id) tx.delete(devices.doc(other));
            if (before) tx.delete(before);
            if (after) tx.set(after, { id });
          }
          if (next) tx.set(ref, next);
          else if (old) tx.delete(ref);
          return next;
        }),
      async devices(uid) {
        const results = await devices.where("uid", "==", uid).get();
        return results.docs.map((doc) => [doc.id, doc.data()]);
      },
    },
  });
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const service = createSender();
  const origins = new Set(
    (process.env.PUSH_ORIGINS ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
  );
  if (!origins.size) throw Error("Set PUSH_ORIGINS");
  createServer(async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Content-Type", "application/json");
    try {
      const origin = req.headers.origin;
      if (origin && !origins.has(origin)) throw new RequestError(403);
      if (origin) res.setHeader("Access-Control-Allow-Origin", origin);
      res.setHeader("Vary", "Origin");
      res.setHeader("Access-Control-Allow-Methods", "POST");
      res.setHeader(
        "Access-Control-Allow-Headers",
        "Authorization, Content-Type",
      );
      if (req.method === "OPTIONS") {
        res.writeHead(204).end();
        return;
      }
      if (
        req.method !== "POST" ||
        req.headers["content-type"]?.split(";")[0] !== "application/json"
      )
        throw new RequestError(400);
      let raw = "";
      req.setEncoding("utf8");
      for await (const chunk of req) {
        raw += chunk;
        if (raw.length > 8192) throw new RequestError(413);
      }
      let input;
      try {
        input = JSON.parse(raw);
      } catch {
        throw new RequestError(400);
      }
      res.end(
        JSON.stringify(
          await service.handle(
            req.url.slice(1),
            req.headers.authorization,
            input,
          ),
        ),
      );
    } catch (error) {
      res.statusCode = error instanceof RequestError ? error.status : 503;
      res.end('{"error":"Request failed"}');
    }
  }).listen(Number(process.env.PORT ?? 8080), process.env.HOST ?? "127.0.0.1");
}
