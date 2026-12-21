import { test } from "node:test";
import assert from "node:assert/strict";
import { createService } from "./service.mjs";
import { deliver, toast, validTarget } from "./providers.mjs";

const secret = "a".repeat(64);
const token = "abc:123".repeat(12);
function fixture(options = {}) {
  const records = new Map(),
    sent = [];
  const store = {
    async change(k, fn) {
      const v = fn(records.get(k));
      if (v) records.set(k, v);
      else records.delete(k);
      return v;
    },
    async devices() {
      return [...records];
    },
  };
  const server = createService({
    store,
    ...options,
    verify: async (uid) => ({ uid }),
    send: async (...args) => {
      sent.push(args);
      return options.accepted ?? true;
    },
  });
  const call = (action, user = "alice", input = {}) =>
    server.handle(action, user ? "Bearer " + user : "", { secret, ...input });
  return { records, sent, server, call };
}
test("verified identity owns registration, tests, refresh and sign-out cleanup", async () => {
  const { records, sent, call } = fixture();
  const target = { token, transport: "fcm-web", uid: "bob" };
  await assert.rejects(call("register", "", target), { status: 401 });
  await call("register", "alice", target);
  await assert.rejects(call("register", "bob", target), { status: 403 });
  await assert.rejects(call("test", "bob"), { status: 403 });
  await assert.rejects(call("send", "alice"), { status: 404 });
  await call("register", "alice", { ...target, token: token + "2" });
  await call("test", "alice", { body: "untrusted" });
  await assert.rejects(call("test"), { status: 429 });
  assert.equal(sent[0][0].token, token + "2");
  assert.notEqual(sent[0][1].body, "untrusted");
  await call("revoke", "", { secret: "b".repeat(64) });
  assert.equal(records.size, 1);
  await call("revoke", "");
  assert.equal(records.size, 0);
});
test("active desktop delivery is private, bounded and consumed once", async () => {
  const { call, server } = fixture();
  await call("register", "alice", { transport: "active", token: "" });
  await server.sendToUser("bob", { title: "other", body: "" });
  await server.sendToUser("alice", { title: "own", body: "hello" });
  await assert.rejects(call("poll", "bob"), { status: 403 });
  assert.deepEqual(
    (await call("poll")).messages.map((m) => m.title),
    ["own"],
  );
  assert.deepEqual((await call("poll")).messages, []);
});
test("FCM data and notification payloads are distinct and permanent failures retire tokens", async () => {
  const messages = [];
  const input = { title: "Title", body: "Body", route: "/settings", id: "1" };
  for (const transport of ["fcm-web", "fcm-android"])
    await deliver({ transport, token }, input, {
      send: (m) => messages.push(m),
    });
  assert.equal(messages[0].notification, undefined);
  assert.equal(messages[1].notification.title, "Title");
  assert.equal(
    await deliver({ transport: "fcm-web", token }, input, {
      send: async () => {
        throw { code: "messaging/registration-token-not-registered" };
      },
    }),
    false,
  );
});
test("WNS URLs and XML are constrained", () => {
  assert.ok(validTarget("wns", "https://db5.notify.windows.com/?token=abc"));
  for (const url of [
    "http://x.notify.windows.com",
    "https://evil.test",
    "https://x.notify.windows.com.evil.test",
    "https://x.notify.windows.com@evil.test",
  ])
    assert.equal(validTarget("wns", url), false);
  assert.match(
    toast({ title: "<alert>", body: "A&B", route: "/" }),
    /&lt;alert&gt;.*A&amp;B/,
  );
});

test("expired registrations stop receiving sends and unregistered tokens are removed", async () => {
  let time = 1;
  const { call, server, sent, records } = fixture({
    now: () => time,
    accepted: false,
  });
  const target = { transport: "fcm-web", token };
  const message = { title: "News", body: "Update" };
  await call("register", "alice", target);
  time += 31 * 86400000;
  assert.deepEqual(await server.sendToUser("alice", message), []);
  assert.equal(sent.length, 0);
  await call("register", "alice", target);
  const [result] = await server.sendToUser("alice", message);
  assert.equal(result.reason.status, 410);
  assert.equal(records.size, 0);
});
