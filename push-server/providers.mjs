import { connect } from "node:http2";
import { readFileSync } from "node:fs";
import { sign } from "node:crypto";

export function validChannel(value) {
  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" &&
      !url.port &&
      !url.username &&
      !url.password &&
      url.hostname.endsWith(".notify.windows.com")
    );
  } catch {
    return false;
  }
}
export function validTarget(transport, token) {
  if (typeof token !== "string" || token.length > 4096) return false;
  switch (transport) {
    case "active":
      return !token;
    case "fcm-web":
    case "fcm-android":
      return /^[\w:-]{20,4096}$/.test(token);
    case "apns-ios":
    case "apns-macos":
      return /^[a-f\d]{64,256}$/i.test(token);
    case "wns":
      return validChannel(token);
    default:
      return false;
  }
}
const encode = (value) =>
  Buffer.from(JSON.stringify(value)).toString("base64url");
let cached;
function providerToken(env) {
  const key = JSON.stringify([
    env.APNS_KEY_ID,
    env.APNS_TEAM_ID,
    env.APNS_KEY_FILE,
  ]);
  if (cached?.key === key && cached.expires > Date.now()) return cached.jwt;
  const input =
    encode({ alg: "ES256", kid: env.APNS_KEY_ID }) +
    "." +
    encode({ iss: env.APNS_TEAM_ID, iat: Math.floor(Date.now() / 1000) });
  const signature = sign("sha256", Buffer.from(input), {
    key: readFileSync(env.APNS_KEY_FILE),
    dsaEncoding: "ieee-p1363",
  }).toString("base64url");
  cached = {
    jwt: input + "." + signature,
    key,
    expires: Date.now() + 50 * 60000,
  };
  return cached.jwt;
}
function apns({ transport, token }, { title, body, route }, env) {
  const host =
    env.APNS_ENV === "production"
      ? "api.push.apple.com"
      : "api.sandbox.push.apple.com";
  const topic =
    transport === "apns-ios" ? env.APNS_IOS_TOPIC : env.APNS_MACOS_TOPIC;
  if (!topic || !env.APNS_KEY_FILE || !env.APNS_KEY_ID || !env.APNS_TEAM_ID)
    throw Error("APNs not configured");
  const jwt = providerToken(env);
  return new Promise((resolve, reject) => {
    const client = connect("https://" + host);
    const fail = () => {
      client.destroy();
      reject(Error("APNs unavailable"));
    };
    client.setTimeout(12000, fail);
    client.on("error", fail);
    const req = client.request({
      ":method": "POST",
      ":path": "/3/device/" + token,
      authorization: "bearer " + jwt,
      "apns-topic": topic,
      "apns-push-type": "alert",
    });
    let status = 0,
      data = "";
    req
      .on("error", fail)
      .on("response", (headers) => {
        status = headers[":status"];
      })
      .on("data", (chunk) => {
        data += chunk;
      })
      .on("end", () => {
        client.close();
        if (status === 200) resolve(true);
        else if (status === 410 || data.includes('"BadDeviceToken"'))
          resolve(false);
        else reject(Error("APNs send failed"));
      });
    req.end(
      JSON.stringify({
        aps: { alert: { title, body }, sound: "default" },
        route,
      }),
    );
  });
}
const escapeXml = (s) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
export function toast({ title, body, route }) {
  const launch = escapeXml(JSON.stringify({ id: 1, data: { route } }));
  return (
    '<toast launch="' +
    launch +
    '"><visual><binding template="ToastGeneric"><text>' +
    escapeXml(title) +
    "</text><text>" +
    escapeXml(body) +
    "</text></binding></visual></toast>"
  );
}
async function wns(token, message, env) {
  if (!validChannel(token) || !env.WNS_PACKAGE_SID || !env.WNS_CLIENT_SECRET)
    throw Error("WNS not configured");
  const login = await fetch("https://login.live.com/accesstoken.srf", {
    method: "POST",
    redirect: "error",
    body: new URLSearchParams({
      grant_type: "client_credentials",
      client_id: env.WNS_PACKAGE_SID,
      client_secret: env.WNS_CLIENT_SECRET,
      scope: "notify.windows.com",
    }),
    signal: AbortSignal.timeout(6000),
  });
  if (!login.ok) throw Error("WNS authorization failed");
  const { access_token } = await login.json();
  const response = await fetch(token, {
    method: "POST",
    redirect: "error",
    headers: {
      Authorization: "Bearer " + access_token,
      "Content-Type": "text/xml",
      "X-WNS-Type": "wns/toast",
    },
    body: toast(message),
    signal: AbortSignal.timeout(7000),
  });
  if ([404, 410].includes(response.status)) return false;
  if (!response.ok) throw Error("WNS send failed");
  return true;
}
export async function deliver(device, message, messaging, env = process.env) {
  const { token, transport } = device;
  if (!validTarget(transport, token)) throw Error("Invalid delivery target");
  if (transport.startsWith("apns-")) return apns(device, message, env);
  if (transport === "wns") return wns(token, message, env);
  if (transport === "active") throw Error("Use the active delivery queue");
  const { title, body, route, id } = message;
  try {
    await messaging.send(
      transport === "fcm-web"
        ? {
            token,
            data: { title, body, route, id },
            webpush: { headers: { TTL: "3600" } },
          }
        : {
            token,
            notification: { title, body },
            data: { route, id },
            android: { priority: "high", ttl: 3600000 },
          },
    );
    return true;
  } catch (error) {
    if (
      [
        "messaging/invalid-registration-token",
        "messaging/registration-token-not-registered",
      ].includes(error.code)
    )
      return false;
    throw error;
  }
}
